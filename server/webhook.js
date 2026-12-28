import { db } from './db.js';
import {
  computeExpirationDate,
  normalizePlanPeriod,
  sanitizeEmail,
  sanitizeUserPublic,
} from './subscriptions.js';
import { sendPushToUser } from './push.js';

/**
 * Handler para webhook de checkout (ex.: order.paid).
 * Compatível com o JSON exato enviado pelo gateway.
 * Se não vier período da assinatura no JSON, cadastra como vitalício (lifetime).
 * Usuários novos são criados sem senha para definir no primeiro acesso.
 */
export async function handleCheckoutWebhook(req, res) {
  const configuredSecret = (process.env.WEBHOOK_SECRET || '').trim();
  if (configuredSecret) {
    const provided =
      req.headers['x-webhook-secret'] ||
      req.headers['x-api-key'] ||
      req.query.secret ||
      '';
    if (provided !== configuredSecret) {
      return res.status(401).json({ error: 'Webhook secret inválido.' });
    }
  }

  const payload = req.body || {};
  const event = String(payload.event || '').trim().toLowerCase();
  const status = String(payload.status || payload.subscription?.status || '').trim().toLowerCase();
  const customer = payload.customer || {};
  const email = sanitizeEmail(customer.email || payload.email || '');
  const name = String(customer.name || payload.name || '').trim();
  const phone = String(customer.phone || payload.phone || '').replace(/\s+/g, '').trim();
  const orderId = payload.id !== undefined ? String(payload.id) : '';
  const transactionId = String(payload.transaction_id || '');
  const totalAmount = Number(payload.total_amount || 0) || null;
  const paymentMethod = String(payload.payment_method || '');

  // Se não vier período no JSON, normaliza para 'lifetime' (vitalício)
  const rawPeriod =
    payload.subscription_period ??
    payload.subscription?.period ??
    payload.period ??
    '';
  const rawLabel = payload.subscription?.period_label ?? '';
  const plan = normalizePlanPeriod(rawPeriod, rawLabel);

  const logStmt = db.prepare(`
    INSERT INTO webhook_logs (event, order_id, customer_email, plan, status, payload, result)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  if (!email || !email.includes('@')) {
    logStmt.run(event, orderId, email, plan, status, JSON.stringify(payload), 'ignored: invalid email');
    return res.status(400).json({ error: 'E-mail do cliente ausente ou inválido no JSON.' });
  }

  // Trata reembolso / cancelamento / expiração se vier no evento
  const negativeEvents = [
    'order.refunded',
    'order.canceled',
    'order.cancelled',
    'order.chargeback',
    'subscription.canceled',
    'subscription.cancelled',
    'subscription.expired',
  ];
  const negativeStatuses = ['refunded', 'canceled', 'cancelled', 'chargeback', 'expired'];

  const isNegative =
    negativeEvents.includes(event) || negativeStatuses.includes(status);

  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (isNegative) {
    if (existing && existing.role !== 'admin') {
      const nextStatus = status === 'expired' || event.includes('expired') ? 'expired' : 'suspended';
      db.prepare(`
        UPDATE users
        SET status = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(nextStatus, existing.id);

      logStmt.run(event, orderId, email, existing.plan, status, JSON.stringify(payload), `updated:${nextStatus}`);
      return res.json({
        ok: true,
        action: 'deactivated',
        status: nextStatus,
        email,
      });
    }

    logStmt.run(event, orderId, email, plan, status, JSON.stringify(payload), 'ignored:negative_no_user');
    return res.json({ ok: true, action: 'ignored', email });
  }

  // Pagamento aprovado / assinatura ativa
  const startDate =
    payload.subscription?.current_period_start ||
    payload.timestamp ||
    payload.created_at ||
    new Date().toISOString();

  const isRenewal = Boolean(payload.subscription?.is_renewal);
  const expiresAt = computeExpirationDate({
    plan,
    startDate,
    existingExpiresAt: existing?.expires_at || null,
    isRenewal: isRenewal || Boolean(existing && existing.status === 'active'),
  });

  if (!existing) {
    const info = db.prepare(`
      INSERT INTO users (
        name, email, phone, password_hash, role, plan, status, expires_at,
        onboarding_completed, last_order_id, last_transaction_id,
        last_payment_amount, last_payment_method
      ) VALUES (?, ?, ?, NULL, 'user', ?, 'active', ?, 0, ?, ?, ?, ?)
    `).run(
      name || email.split('@')[0],
      email,
      phone,
      plan,
      expiresAt,
      orderId,
      transactionId,
      totalAmount,
      paymentMethod
    );

    const created = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
    logStmt.run(event || 'order.paid', orderId, email, plan, 'active', JSON.stringify(payload), 'created');

    return res.status(201).json({
      ok: true,
      action: 'created',
      user: sanitizeUserPublic(created),
    });
  }

  // Não sobrescreve a role/plano do admin caso o próprio admin faça uma compra de teste
  if (existing.role === 'admin') {
    logStmt.run(event || 'order.paid', orderId, email, existing.plan, 'active', JSON.stringify(payload), 'skipped:admin');
    return res.json({ ok: true, action: 'skipped_admin', user: sanitizeUserPublic(existing) });
  }

  db.prepare(`
    UPDATE users
    SET name = COALESCE(NULLIF(?, ''), name),
        phone = COALESCE(NULLIF(?, ''), phone),
        plan = ?,
        status = 'active',
        expires_at = ?,
        last_order_id = ?,
        last_transaction_id = ?,
        last_payment_amount = ?,
        last_payment_method = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(
    name,
    phone,
    plan,
    expiresAt,
    orderId,
    transactionId,
    totalAmount,
    paymentMethod,
    existing.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(existing.id);
  logStmt.run(event || 'order.paid', orderId, email, plan, 'active', JSON.stringify(payload), 'updated');

  // Envia push se o usuário já tiver notificações ativas
  sendPushToUser(updated.id, {
    title: '✅ Assinatura ativada — Modo Fantasma',
    body: plan === 'lifetime'
      ? 'Seu acesso vitalício foi liberado com sucesso!'
      : 'Seu plano foi renovado e o acesso está 100% liberado.',
    url: '/',
    tag: 'subscription-updated',
  }).catch(() => {});

  return res.json({
    ok: true,
    action: 'updated',
    user: sanitizeUserPublic(updated),
  });
}
