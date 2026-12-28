// Helpers de assinatura e cálculo de vencimento no mesmo dia do mês

export const PLAN_LABELS = {
  monthly: 'Mensal',
  quarterly: 'Trimestral',
  annual: 'Anual',
  lifetime: 'Vitalício',
};

export const PLAN_MONTHS = {
  monthly: 1,
  quarterly: 3,
  annual: 12,
  lifetime: null,
};

/**
 * Sanitiza um e-mail vindo de webhooks/formulários.
 * Trata inclusive casos onde um cliente cola mailto: ou colchetes markdown.
 */
export function sanitizeEmail(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let s = raw.trim();
  const mailtoMatch = s.match(/([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/);
  if (mailtoMatch) {
    return mailtoMatch[1].toLowerCase();
  }
  return s.toLowerCase();
}

/**
 * Normaliza o período vindo do JSON do checkout.
 * Se não vier período, retorna 'lifetime' (vitalício), conforme regra do sistema.
 */
export function normalizePlanPeriod(rawPeriod, rawLabel) {
  const candidate = String(rawPeriod || rawLabel || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (!candidate) return 'lifetime';

  if (['monthly', 'mensal', 'mes', 'month', '1m', '30d'].includes(candidate)) {
    return 'monthly';
  }
  if (['quarterly', 'trimestral', 'trimestre', 'quarter', '3m', '90d'].includes(candidate)) {
    return 'quarterly';
  }
  if (['annual', 'yearly', 'anual', 'ano', 'year', '12m', '365d', '366d'].includes(candidate)) {
    return 'annual';
  }
  if (['lifetime', 'vitalicio', 'permanente', 'forever', 'unico', 'unico_pagamento'].includes(candidate)) {
    return 'lifetime';
  }

  return 'lifetime';
}

/**
 * Adiciona N meses preservando o mesmo dia do mês (fazendo clamp se o mês alvo tiver menos dias).
 * Ex.: 2026-12-21 + 1 mês = 2027-01-21
 * Ex.: 2027-01-31 + 1 mês = 2027-02-28
 */
export function addMonthsSameDay(baseDate, monthsToAdd) {
  const date = new Date(baseDate.getTime());
  const originalDay = date.getDate();

  // Vai para o dia 1 antes de alterar o mês para evitar overflow automático do JS
  date.setDate(1);
  date.setMonth(date.getMonth() + monthsToAdd);

  const lastDayOfTargetMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0
  ).getDate();

  date.setDate(Math.min(originalDay, lastDayOfTargetMonth));
  return date;
}

/**
 * Converte strings "YYYY-MM-DD HH:mm:ss" ou ISO para Date válida.
 */
export function parseFlexibleDate(value) {
  if (!value) return new Date();
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;

  const str = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)
    ? str.replace(' ', 'T') + '-03:00'
    : str;

  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return new Date();
  }
  return parsed;
}

/**
 * Calcula a data de vencimento (ISO string) ou null se vitalício.
 */
export function computeExpirationDate({ plan, startDate, existingExpiresAt, isRenewal }) {
  const months = PLAN_MONTHS[plan];
  if (months === null || months === undefined) {
    return null; // vitalício
  }

  let base = parseFlexibleDate(startDate);

  // Se for renovação e o usuário ainda tiver prazo futuro válido, estende a partir dele
  if (isRenewal && existingExpiresAt) {
    const currentExpiry = new Date(existingExpiresAt);
    if (!Number.isNaN(currentExpiry.getTime()) && currentExpiry > base) {
      base = currentExpiry;
    }
  }

  return addMonthsSameDay(base, months).toISOString();
}

export function getEffectiveStatus(user) {
  if (!user) return 'expired';
  if (user.role === 'admin') return 'active';
  if (user.status === 'suspended') return 'suspended';
  if (user.plan === 'lifetime') return user.status === 'expired' ? 'expired' : 'active';
  if (!user.expires_at) return user.status || 'active';

  const expiresAt = new Date(user.expires_at);
  if (Number.isNaN(expiresAt.getTime())) return user.status || 'active';

  if (expiresAt.getTime() < Date.now()) {
    return 'expired';
  }
  return user.status === 'expired' ? 'expired' : 'active';
}

export function formatDaysRemaining(user) {
  if (!user || user.role === 'admin' || user.plan === 'lifetime' || !user.expires_at) {
    return null;
  }
  const diffMs = new Date(user.expires_at).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function sanitizeUserPublic(user) {
  if (!user) return null;
  const effectiveStatus = getEffectiveStatus(user);
  return {
    id: user.id,
    name: user.name || '',
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    plan: user.plan || 'lifetime',
    plan_label: PLAN_LABELS[user.plan] || 'Vitalício',
    status: effectiveStatus,
    raw_status: user.status,
    expires_at: user.expires_at || null,
    days_remaining: formatDaysRemaining(user),
    has_password: Boolean(user.password_hash),
    onboarding_completed: Boolean(user.onboarding_completed),
    last_login_at: user.last_login_at || null,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
}
