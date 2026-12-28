import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, initDatabase } from './db.js';
import {
  clearSession,
  createSession,
  hashPassword,
  requireAdmin,
  requireAuth,
  revokeUserSessions,
  verifyPassword,
} from './auth.js';
import {
  computeExpirationDate,
  getEffectiveStatus,
  normalizePlanPeriod,
  sanitizeEmail,
  sanitizeUserPublic,
} from './subscriptions.js';
import {
  getVapidPublicKey,
  initWebPush,
  removePushSubscription,
  runScheduledPushCycle,
  savePushSubscription,
  sendPushBroadcast,
  sendPushToUser,
  startPushCronJobs,
} from './push.js';
import { handleCheckoutWebhook } from './webhook.js';
import {
  CHECKLIST_ITEMS,
  SHORTCUTS,
  TUTORIALS,
  TUTORIAL_CATEGORIES,
} from './tutorials-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

// Inicializa SQLite, admin das env vars, Web Push VAPID e crons 3x/dia
initDatabase();
initWebPush();
startPushCronJobs();

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Cabeçalhos de segurança básicos e isolamento de cache para API
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
});

// ========================
// HEALTHCHECK
// ========================
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'modo-fantasma-pwa',
    timestamp: new Date().toISOString(),
  });
});

// ========================
// WEBHOOK DO CHECKOUT
// ========================
app.post('/api/webhook/checkout', handleCheckoutWebhook);
app.post('/api/webhook', handleCheckoutWebhook);

// ========================
// AUTENTICAÇÃO EM 2 ETAPAS (SEM CADASTRO PÚBLICO)
// ========================
app.post('/api/auth/check-email', (req, res) => {
  const email = sanitizeEmail(req.body?.email || '');
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Digite um e-mail válido.' });
  }

  const user = db.prepare('SELECT id, name, email, role, password_hash, status, plan, expires_at FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.json({ status: 'not_found' });
  }

  if (user.role === 'admin') {
    return res.json({
      status: 'admin',
      name: user.name || 'Administrador',
    });
  }

  if (!user.password_hash) {
    return res.json({
      status: 'needs_password',
      name: user.name || '',
    });
  }

  return res.json({
    status: 'has_password',
    name: user.name || '',
  });
});

app.post('/api/auth/set-password', (req, res) => {
  const email = sanitizeEmail(req.body?.email || '');
  const password = String(req.body?.password || '');
  const confirmPassword = String(req.body?.confirmPassword || '');

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'E-mail inválido.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'A senha precisa ter pelo menos 6 caracteres.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'As senhas não coincidem. Confira e tente novamente.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(404).json({ error: 'Conta não encontrada para este e-mail.' });
  }
  if (user.role === 'admin') {
    return res.status(403).json({ error: 'A senha do administrador é definida pelas variáveis de ambiente.' });
  }
  if (user.password_hash) {
    return res.status(409).json({ error: 'Esta conta já possui senha cadastrada. Use a tela de login.' });
  }

  const hash = hashPassword(password);
  db.prepare(`
    UPDATE users
    SET password_hash = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(hash, user.id);

  // Isolamento: revoga eventuais sessões antigas e cria nova sessão limpa
  revokeUserSessions(user.id);
  createSession(req, res, user.id);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json({
    ok: true,
    user: sanitizeUserPublic(updated),
  });
});

app.post('/api/auth/login', (req, res) => {
  const email = sanitizeEmail(req.body?.email || '');
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Informe e-mail e senha.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !user.password_hash || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
  }

  if (user.role !== 'admin' && user.status === 'suspended') {
    return res.status(403).json({ error: 'Sua conta está suspensa. Entre em contato com o suporte.' });
  }

  // Isolamento: cria nova sessão exclusiva para este usuário
  createSession(req, res, user.id);

  const fresh = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json({
    ok: true,
    user: sanitizeUserPublic(fresh),
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearSession(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const pushCountRow = db
    .prepare('SELECT COUNT(*) AS count FROM push_subscriptions WHERE user_id = ?')
    .get(req.user.id);

  res.json({
    user: req.userPublic,
    push_enabled_devices: pushCountRow ? pushCountRow.count : 0,
  });
});

app.post('/api/auth/onboarding-complete', requireAuth, (req, res) => {
  db.prepare(`
    UPDATE users SET onboarding_completed = 1, updated_at = datetime('now') WHERE id = ?
  `).run(req.user.id);
  res.json({ ok: true });
});

// ========================
// WEB PUSH (VAPID)
// ========================
app.get('/api/push/vapid-public-key', (_req, res) => {
  res.json({ publicKey: getVapidPublicKey() });
});

app.post('/api/push/subscribe', requireAuth, (req, res) => {
  try {
    savePushSubscription(req.user.id, req.body?.subscription, req.headers['user-agent'] || '');
    const countRow = db
      .prepare('SELECT COUNT(*) AS count FROM push_subscriptions WHERE user_id = ?')
      .get(req.user.id);
    res.json({ ok: true, devices: countRow?.count || 1 });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Erro ao registrar notificação push.' });
  }
});

app.post('/api/push/unsubscribe', requireAuth, (req, res) => {
  removePushSubscription(req.user.id, req.body?.endpoint || null);
  res.json({ ok: true });
});

app.post('/api/push/test', requireAuth, async (req, res) => {
  const result = await sendPushToUser(req.user.id, {
    title: '👻 Notificação de teste — Modo Fantasma',
    body: 'Seu Web Push real está ativo! Você receberá alertas mesmo com o app fechado.',
    url: '/',
    tag: 'test-push',
    renotify: true,
  });
  res.json({ ok: true, ...result });
});

// ========================
// CONTEÚDO E DADOS ISOLADOS POR CONTA
// ========================
app.get('/api/content', requireAuth, (req, res) => {
  const userId = req.user.id;
  const effectiveStatus = getEffectiveStatus(req.user);

  const progressRows = db
    .prepare('SELECT tutorial_id, completed, favorite FROM user_progress WHERE user_id = ?')
    .all(userId);
  const noteRows = db
    .prepare('SELECT tutorial_id, note, updated_at FROM user_notes WHERE user_id = ?')
    .all(userId);
  const checklistRows = db
    .prepare('SELECT item_id, checked FROM user_checklist WHERE user_id = ?')
    .all(userId);

  const progress = {};
  for (const row of progressRows) {
    progress[row.tutorial_id] = {
      completed: Boolean(row.completed),
      favorite: Boolean(row.favorite),
    };
  }

  const notes = {};
  for (const row of noteRows) {
    notes[row.tutorial_id] = row.note;
  }

  const checklist = {};
  for (const row of checklistRows) {
    checklist[row.item_id] = Boolean(row.checked);
  }

  // Se o plano estiver expirado (e não for admin), sinaliza bloqueio suave com prévias
  const isLocked = req.user.role !== 'admin' && effectiveStatus !== 'active';

  res.json({
    isLocked,
    effectiveStatus,
    categories: TUTORIAL_CATEGORIES,
    tutorials: isLocked
      ? TUTORIALS.map((t) => ({
          id: t.id,
          number: t.number,
          title: t.title,
          subtitle: t.subtitle,
          category: t.category,
          platform: t.platform,
          duration: t.duration,
          level: t.level,
          featured: t.featured,
          mockupType: t.mockupType,
          summary: t.summary,
          locked: true,
          steps: [],
          warnings: [],
        }))
      : TUTORIALS,
    shortcuts: isLocked ? SHORTCUTS.slice(0, 2) : SHORTCUTS,
    checklistItems: CHECKLIST_ITEMS,
    progress,
    notes,
    checklist,
  });
});

app.post('/api/progress/:tutorialId', requireAuth, (req, res) => {
  const userId = req.user.id;
  const tutorialId = String(req.params.tutorialId);
  if (!TUTORIALS.some((t) => t.id === tutorialId)) {
    return res.status(404).json({ error: 'Tutorial não encontrado.' });
  }

  const current = db
    .prepare('SELECT completed, favorite FROM user_progress WHERE user_id = ? AND tutorial_id = ?')
    .get(userId, tutorialId);

  const completed =
    typeof req.body?.completed === 'boolean'
      ? req.body.completed ? 1 : 0
      : current ? current.completed : 0;

  const favorite =
    typeof req.body?.favorite === 'boolean'
      ? req.body.favorite ? 1 : 0
      : current ? current.favorite : 0;

  db.prepare(`
    INSERT INTO user_progress (user_id, tutorial_id, completed, favorite, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(user_id, tutorial_id) DO UPDATE SET
      completed = excluded.completed,
      favorite = excluded.favorite,
      updated_at = datetime('now')
  `).run(userId, tutorialId, completed, favorite);

  res.json({
    ok: true,
    tutorialId,
    completed: Boolean(completed),
    favorite: Boolean(favorite),
  });
});

app.put('/api/notes/:tutorialId', requireAuth, (req, res) => {
  const userId = req.user.id;
  const tutorialId = String(req.params.tutorialId);
  if (!TUTORIALS.some((t) => t.id === tutorialId)) {
    return res.status(404).json({ error: 'Tutorial não encontrado.' });
  }

  const note = String(req.body?.note || '').slice(0, 2000);
  db.prepare(`
    INSERT INTO user_notes (user_id, tutorial_id, note, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(user_id, tutorial_id) DO UPDATE SET
      note = excluded.note,
      updated_at = datetime('now')
  `).run(userId, tutorialId, note);

  res.json({ ok: true, tutorialId, note });
});

app.post('/api/checklist/:itemId', requireAuth, (req, res) => {
  const userId = req.user.id;
  const itemId = String(req.params.itemId);
  if (!CHECKLIST_ITEMS.some((i) => i.id === itemId)) {
    return res.status(404).json({ error: 'Item de checklist não encontrado.' });
  }

  const checked = req.body?.checked ? 1 : 0;
  db.prepare(`
    INSERT INTO user_checklist (user_id, item_id, checked, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(user_id, item_id) DO UPDATE SET
      checked = excluded.checked,
      updated_at = datetime('now')
  `).run(userId, itemId, checked);

  res.json({ ok: true, itemId, checked: Boolean(checked) });
});

// ========================
// PAINEL ADMINISTRATIVO
// ========================
app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const allUsers = db.prepare('SELECT * FROM users').all();
  const nonAdmins = allUsers.filter((u) => u.role !== 'admin');
  const active = nonAdmins.filter((u) => getEffectiveStatus(u) === 'active').length;
  const expired = nonAdmins.filter((u) => getEffectiveStatus(u) === 'expired').length;
  const suspended = nonAdmins.filter((u) => getEffectiveStatus(u) === 'suspended').length;
  const pushSubs = db.prepare('SELECT COUNT(*) AS count FROM push_subscriptions').get()?.count || 0;
  const webhooks = db.prepare('SELECT COUNT(*) AS count FROM webhook_logs').get()?.count || 0;

  const byPlan = {
    monthly: nonAdmins.filter((u) => u.plan === 'monthly').length,
    quarterly: nonAdmins.filter((u) => u.plan === 'quarterly').length,
    annual: nonAdmins.filter((u) => u.plan === 'annual').length,
    lifetime: nonAdmins.filter((u) => u.plan === 'lifetime').length,
  };

  res.json({
    totalUsers: nonAdmins.length,
    active,
    expired,
    suspended,
    pushSubs,
    webhooks,
    byPlan,
  });
});

app.get('/api/admin/users', requireAdmin, (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const statusFilter = String(req.query.status || 'all');
  const planFilter = String(req.query.plan || 'all');

  const rows = db.prepare(`
    SELECT
      u.*,
      (SELECT COUNT(*) FROM push_subscriptions ps WHERE ps.user_id = u.id) AS push_devices,
      (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = u.id AND up.completed = 1) AS completed_tutorials
    FROM users u
    ORDER BY u.role DESC, u.created_at DESC
  `).all();

  let users = rows.map((row) => ({
    ...sanitizeUserPublic(row),
    push_devices: row.push_devices || 0,
    completed_tutorials: row.completed_tutorials || 0,
    last_order_id: row.last_order_id || '',
    last_payment_amount: row.last_payment_amount || null,
    last_payment_method: row.last_payment_method || '',
  }));

  if (q) {
    users = users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
    );
  }
  if (statusFilter !== 'all') {
    users = users.filter((u) => u.status === statusFilter);
  }
  if (planFilter !== 'all') {
    users = users.filter((u) => u.plan === planFilter);
  }

  res.json({ users });
});

app.post('/api/admin/users', requireAdmin, (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = sanitizeEmail(req.body?.email || '');
  const phone = String(req.body?.phone || '').trim();
  const plan = normalizePlanPeriod(req.body?.plan || 'lifetime');
  const status = ['active', 'expired', 'suspended'].includes(req.body?.status)
    ? req.body.status
    : 'active';

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'E-mail inválido.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'Já existe um usuário com este e-mail.' });
  }

  const expiresAt =
    req.body?.expires_at
      ? new Date(req.body.expires_at).toISOString()
      : computeExpirationDate({ plan, startDate: new Date(), existingExpiresAt: null, isRenewal: false });

  const info = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, role, plan, status, expires_at, onboarding_completed)
    VALUES (?, ?, ?, NULL, 'user', ?, ?, ?, 0)
  `).run(name || email.split('@')[0], email, phone, plan, status, plan === 'lifetime' ? null : expiresAt);

  const created = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ok: true, user: sanitizeUserPublic(created) });
});

app.put('/api/admin/users/:id', requireAdmin, (req, res) => {
  const targetId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  if (!existing) {
    return res.status(404).json({ error: 'Usuário não encontrado.' });
  }

  const name = req.body?.name !== undefined ? String(req.body.name).trim() : existing.name;
  const email = req.body?.email !== undefined ? sanitizeEmail(req.body.email) : existing.email;
  const phone = req.body?.phone !== undefined ? String(req.body.phone).trim() : existing.phone;
  const plan = req.body?.plan !== undefined ? normalizePlanPeriod(req.body.plan) : existing.plan;
  const status =
    req.body?.status && ['active', 'expired', 'suspended'].includes(req.body.status)
      ? req.body.status
      : existing.status;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'E-mail inválido.' });
  }

  if (email !== existing.email) {
    const conflict = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(email, targetId);
    if (conflict) {
      return res.status(409).json({ error: 'Outro usuário já utiliza este e-mail.' });
    }
  }

  let expiresAt = existing.expires_at;
  if (plan === 'lifetime') {
    expiresAt = null;
  } else if (req.body?.expires_at === '' || req.body?.expires_at === null) {
    expiresAt = computeExpirationDate({ plan, startDate: new Date(), existingExpiresAt: null, isRenewal: false });
  } else if (req.body?.expires_at) {
    const parsed = new Date(req.body.expires_at);
    if (!Number.isNaN(parsed.getTime())) {
      expiresAt = parsed.toISOString();
    }
  }

  let passwordHash = existing.password_hash;
  if (req.body?.reset_password && existing.role !== 'admin') {
    passwordHash = null;
    revokeUserSessions(targetId);
  }

  if (status === 'suspended' && existing.role !== 'admin') {
    revokeUserSessions(targetId);
  }

  db.prepare(`
    UPDATE users
    SET name = ?,
        email = ?,
        phone = ?,
        plan = ?,
        status = ?,
        expires_at = ?,
        password_hash = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(
    name,
    email,
    phone,
    existing.role === 'admin' ? 'lifetime' : plan,
    existing.role === 'admin' ? 'active' : status,
    existing.role === 'admin' ? null : expiresAt,
    passwordHash,
    targetId
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  res.json({ ok: true, user: sanitizeUserPublic(updated) });
});

app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
  const targetId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  if (!existing) {
    return res.status(404).json({ error: 'Usuário não encontrado.' });
  }
  if (existing.role === 'admin') {
    return res.status(400).json({ error: 'Não é permitido excluir a conta de administrador.' });
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
  res.json({ ok: true });
});

app.get('/api/admin/webhooks', requireAdmin, (_req, res) => {
  const logs = db
    .prepare('SELECT * FROM webhook_logs ORDER BY id DESC LIMIT 40')
    .all();
  res.json({ logs });
});

app.post('/api/admin/push/broadcast', requireAdmin, async (req, res) => {
  const target = ['all', 'active', 'expired'].includes(req.body?.target)
    ? req.body.target
    : 'all';
  const title = String(req.body?.title || 'Modo Fantasma').trim();
  const body = String(req.body?.body || '').trim();
  const url = String(req.body?.url || '/').trim();

  if (!body) {
    return res.status(400).json({ error: 'Digite a mensagem da notificação.' });
  }

  const result = await sendPushBroadcast(target, { title, body, url, renotify: true });
  res.json({ ok: true, ...result });
});

app.post('/api/admin/push/run-cron', requireAdmin, async (_req, res) => {
  const result = await runScheduledPushCycle('manual');
  res.json({ ok: true, ...result });
});

// ========================
// FRONTEND ESTÁTICO & SPA FALLBACK
// ========================
const staticDir = fs.existsSync(DIST_DIR) ? DIST_DIR : PUBLIC_DIR;
app.use(
  express.static(staticDir, {
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

// Garante acesso ao logo.webp da raiz caso solicitado diretamente
app.get('/logo.webp', (_req, res) => {
  const logoPath = path.join(ROOT_DIR, 'logo.webp');
  if (fs.existsSync(logoPath)) {
    return res.sendFile(logoPath);
  }
  res.status(404).end();
});

// Fallback SPA
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Endpoint não encontrado.' });
  }
  const indexHtml = path.join(staticDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  res.status(200).send('Modo Fantasma API rodando. Execute "npm run build" para gerar o frontend.');
});

const PORT = Number(process.env.PORT || 80);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[SERVER] Modo Fantasma PWA rodando na porta ${PORT}`);
});
