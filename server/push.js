import webpush from 'web-push';
import cron from 'node-cron';
import { db, ensureVapidKeys } from './db.js';
import { formatDaysRemaining, getEffectiveStatus } from './subscriptions.js';

let configured = false;
let currentPublicKey = '';

export function initWebPush() {
  const { publicKey, privateKey, subject } = ensureVapidKeys();
  webpush.setVapidDetails(subject, publicKey, privateKey);
  currentPublicKey = publicKey;
  configured = true;
  console.log('[PUSH] Web Push VAPID configurado.');
}

export function getVapidPublicKey() {
  if (!configured) initWebPush();
  return currentPublicKey;
}

export function savePushSubscription(userId, subscription, userAgent = '') {
  if (!subscription || !subscription.endpoint || !subscription.keys) {
    throw new Error('Subscription inválida');
  }
  const { endpoint, keys } = subscription;
  const p256dh = keys.p256dh;
  const auth = keys.auth;

  if (!p256dh || !auth) {
    throw new Error('Chaves p256dh/auth ausentes na subscription');
  }

  // Isolamento: se o mesmo endpoint pertencia a outra conta neste navegador, reatribui para a conta logada
  db.prepare(`
    INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, user_agent, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(endpoint) DO UPDATE SET
      user_id = excluded.user_id,
      p256dh = excluded.p256dh,
      auth = excluded.auth,
      user_agent = excluded.user_agent,
      updated_at = datetime('now')
  `).run(userId, endpoint, p256dh, auth, (userAgent || '').slice(0, 250));
}

export function removePushSubscription(userId, endpoint) {
  if (endpoint) {
    db.prepare('DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?').run(userId, endpoint);
  } else {
    db.prepare('DELETE FROM push_subscriptions WHERE user_id = ?').run(userId);
  }
}

export async function sendPushToUser(userId, payload) {
  if (!configured) initWebPush();

  const subs = db
    .prepare('SELECT id, endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ?')
    .all(userId);

  if (!subs.length) {
    return { sent: 0, failed: 0, removed: 0 };
  }

  const body = JSON.stringify({
    title: payload.title || 'Modo Fantasma',
    body: payload.body || 'Nova atualização disponível no app.',
    url: payload.url || '/',
    tag: payload.tag || 'modo-fantasma',
    renotify: Boolean(payload.renotify),
  });

  let sent = 0;
  let failed = 0;
  let removed = 0;

  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        },
        body,
        { TTL: 60 * 60 * 12 } // 12h
      );
      sent += 1;
    } catch (err) {
      failed += 1;
      const code = err && err.statusCode;
      if (code === 404 || code === 410) {
        db.prepare('DELETE FROM push_subscriptions WHERE id = ?').run(sub.id);
        removed += 1;
      } else {
        console.warn(`[PUSH] Falha ao enviar para sub #${sub.id}:`, code || err.message);
      }
    }
  }

  return { sent, failed, removed };
}

export async function sendPushBroadcast(target, payload) {
  let users = [];
  if (target === 'expired') {
    users = db.prepare(`SELECT * FROM users WHERE role = 'user'`).all().filter(
      (u) => getEffectiveStatus(u) === 'expired'
    );
  } else if (target === 'active') {
    users = db.prepare(`SELECT * FROM users WHERE role = 'user'`).all().filter(
      (u) => getEffectiveStatus(u) === 'active'
    );
  } else {
    users = db.prepare(`SELECT id FROM users`).all();
  }

  let totalSent = 0;
  let totalFailed = 0;
  let totalRemoved = 0;

  for (const user of users) {
    const res = await sendPushToUser(user.id, payload);
    totalSent += res.sent;
    totalFailed += res.failed;
    totalRemoved += res.removed;
  }

  return { users: users.length, sent: totalSent, failed: totalFailed, removed: totalRemoved };
}

const DAILY_TIPS = [
  {
    title: '👀 Truque do dia: Mensagens Apagadas',
    body: 'Já ativou o Histórico de Notificações? Veja o passo a passo para ler tudo o que apagam.',
    url: '/?tutorial=mensagens-apagadas-android',
  },
  {
    title: '🔇 Descubra quem te silenciou',
    body: 'Confira os 5 sinais reais no WhatsApp para saber se alguém ocultou status ou silenciou você.',
    url: '/?tutorial=quem-te-silenciou',
  },
  {
    title: '👻 Ouça áudios em Modo Fantasma',
    body: 'Aprenda a escutar qualquer áudio sem deixar o microfone azul para quem enviou.',
    url: '/?tutorial=audio-modo-fantasma',
  },
  {
    title: '🔐 Esconda conversas com Código Secreto',
    body: 'Tranque chats sensíveis para que só apareçam quando você digitar um código na busca.',
    url: '/?tutorial=codigo-secreto-conversas',
  },
  {
    title: '⚡ Libere gigas ocultos no celular',
    body: 'O WhatsApp guarda cópias antigas e mídias invisíveis. Limpe em 2 minutos sem perder nada.',
    url: '/?tutorial=espaco-oculto-whatsapp',
  },
  {
    title: '🛡️ Blindagem Anti-Golpe (2FA)',
    body: 'Ative a confirmação em duas etapas com e-mail de recuperação para impedir clonagens.',
    url: '/?tutorial=blindagem-anti-clonagem',
  },
];

export async function runScheduledPushCycle(slotLabel = 'manual') {
  console.log(`[CRON PUSH] Executando ciclo (${slotLabel})...`);
  const users = db.prepare(`
    SELECT DISTINCT u.*
    FROM users u
    JOIN push_subscriptions ps ON ps.user_id = u.id
    WHERE u.role = 'user'
  `).all();

  let renewalSent = 0;
  let tipsSent = 0;
  const tip = DAILY_TIPS[new Date().getDate() % DAILY_TIPS.length];

  for (const user of users) {
    const status = getEffectiveStatus(user);
    const days = formatDaysRemaining(user);

    if (status === 'expired') {
      const msgBySlot = {
        manha: 'Seu plano expirou. Renove agora para continuar acessando os tutoriais e atualizações.',
        tarde: 'Acesso pausado! Reative sua assinatura para liberar o Modo Fantasma completo.',
        noite: 'Último aviso de hoje: renove seu plano e não perca as novas funções ocultas.',
      };
      const res = await sendPushToUser(user.id, {
        title: '⚠️ Assinatura vencida — Modo Fantasma',
        body: msgBySlot[slotLabel] || msgBySlot.manha,
        url: '/?tab=profile',
        tag: `renewal-expired-${slotLabel}`,
        renotify: true,
      });
      renewalSent += res.sent;
    } else if (days !== null && days >= 0 && days <= 3) {
      const res = await sendPushToUser(user.id, {
        title: `⏳ Seu plano vence em ${days === 0 ? 'hoje' : `${days} dia(s)`}`,
        body: 'Renove com antecedência para manter o acesso contínuo aos hacks e atualizações.',
        url: '/?tab=profile',
        tag: `renewal-soon-${slotLabel}`,
        renotify: true,
      });
      renewalSent += res.sent;
    } else if (status === 'active' && slotLabel === 'tarde') {
      // Para assinantes ativos, envia 1 dica curada por dia (no turno da tarde) para gerar engajamento
      const res = await sendPushToUser(user.id, {
        title: tip.title,
        body: tip.body,
        url: tip.url,
        tag: 'daily-hack-tip',
      });
      tipsSent += res.sent;
    }
  }

  console.log(`[CRON PUSH] Ciclo (${slotLabel}) concluído — renovação: ${renewalSent}, dicas: ${tipsSent}`);
  return { renewalSent, tipsSent, checkedUsers: users.length };
}

export function startPushCronJobs() {
  const tz = process.env.TZ || 'America/Sao_Paulo';

  // 3× por dia: 09:00, 14:00 e 19:00
  cron.schedule('0 9 * * *', () => runScheduledPushCycle('manha'), { timezone: tz });
  cron.schedule('0 14 * * *', () => runScheduledPushCycle('tarde'), { timezone: tz });
  cron.schedule('0 19 * * *', () => runScheduledPushCycle('noite'), { timezone: tz });

  console.log(`[CRON PUSH] Agendado 3x/dia (09:00, 14:00, 19:00 — ${tz}).`);
}
