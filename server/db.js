import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import webpush from 'web-push';

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'data', 'database.sqlite');
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      plan TEXT NOT NULL DEFAULT 'lifetime' CHECK(plan IN ('monthly', 'quarterly', 'annual', 'lifetime')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'expired', 'suspended')),
      expires_at TEXT,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      last_order_id TEXT,
      last_transaction_id TEXT,
      last_payment_amount REAL,
      last_payment_method TEXT,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      user_agent TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS push_subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      endpoint TEXT NOT NULL UNIQUE,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      user_agent TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      tutorial_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      favorite INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, tutorial_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      tutorial_id TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, tutorial_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_checklist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      item_id TEXT NOT NULL,
      checked INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, item_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS webhook_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event TEXT,
      order_id TEXT,
      customer_email TEXT,
      plan TEXT,
      status TEXT,
      payload TEXT,
      result TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_push_user ON push_subscriptions(user_id);
    CREATE INDEX IF NOT EXISTS idx_progress_user ON user_progress(user_id);
    CREATE INDEX IF NOT EXISTS idx_notes_user ON user_notes(user_id);
    CREATE INDEX IF NOT EXISTS idx_checklist_user ON user_checklist(user_id);
  `);

  syncAdminFromEnv();
  ensureVapidKeys();
}

export function getSetting(key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : null;
}

export function setSetting(key, value) {
  db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `).run(key, value);
}

/**
 * Garante que o admin definido por ADMIN_EMAIL e ADMIN_PASSWORD exista no SQLite.
 */
export function syncAdminFromEnv() {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (!adminEmail || !adminPassword) {
    console.warn('[AUTH] ADMIN_EMAIL ou ADMIN_PASSWORD não configurados. Defina ambos nas variáveis de ambiente do Easypanel.');
    return;
  }

  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(adminEmail);
  const hash = bcrypt.hashSync(adminPassword, 10);

  if (!existing) {
    db.prepare(`
      INSERT INTO users (name, email, password_hash, role, plan, status, expires_at, onboarding_completed)
      VALUES (?, ?, ?, 'admin', 'lifetime', 'active', NULL, 0)
    `).run('Administrador', adminEmail, hash);
    console.log(`[AUTH] Admin criado: ${adminEmail}`);
  } else {
    // Atualiza role/status/senha para sempre refletir as variáveis de ambiente do Easypanel
    const passwordMatches = existing.password_hash
      ? bcrypt.compareSync(adminPassword, existing.password_hash)
      : false;

    if (existing.role !== 'admin' || existing.status !== 'active' || !passwordMatches) {
      db.prepare(`
        UPDATE users
        SET role = 'admin',
            plan = 'lifetime',
            status = 'active',
            expires_at = NULL,
            password_hash = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `).run(hash, existing.id);
      console.log(`[AUTH] Admin sincronizado com variáveis de ambiente: ${adminEmail}`);
    }
  }
}

/**
 * Usa chaves VAPID das env vars; se não existirem, usa/persiste um par gerado no SQLite
 * (garantindo que o Web Push funcione logo no primeiro boot do Easypanel).
 */
export function ensureVapidKeys() {
  const envPublic = (process.env.VAPID_PUBLIC_KEY || '').trim();
  const envPrivate = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const envSubject = (process.env.VAPID_SUBJECT || '').trim();

  if (envPublic && envPrivate) {
    setSetting('vapid_public_key', envPublic);
    setSetting('vapid_private_key', envPrivate);
    setSetting('vapid_subject', envSubject || 'mailto:suporte@modofantasma.app');
    return {
      publicKey: envPublic,
      privateKey: envPrivate,
      subject: envSubject || 'mailto:suporte@modofantasma.app',
    };
  }

  let publicKey = getSetting('vapid_public_key');
  let privateKey = getSetting('vapid_private_key');
  let subject = getSetting('vapid_subject') || 'mailto:suporte@modofantasma.app';

  if (!publicKey || !privateKey) {
    const generated = webpush.generateVAPIDKeys();
    publicKey = generated.publicKey;
    privateKey = generated.privateKey;
    setSetting('vapid_public_key', publicKey);
    setSetting('vapid_private_key', privateKey);
    setSetting('vapid_subject', subject);
    console.log('[PUSH] Novo par de chaves VAPID gerado e salvo no SQLite.');
  }

  return { publicKey, privateKey, subject };
}
