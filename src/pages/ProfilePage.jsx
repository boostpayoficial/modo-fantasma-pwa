import React from 'react';
import {
  User,
  Bell,
  BellOff,
  Sparkles,
  LogOut,
  ShieldCheck,
  Calendar,
  Send,
  AlertTriangle,
} from 'lucide-react';

function formatDateBr(iso) {
  if (!iso) return 'Acesso Vitalício (nunca expira)';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

export default function ProfilePage({
  user,
  pushEnabled,
  pushLoading,
  onEnablePush,
  onDisablePush,
  onTestPush,
  onStartTour,
  onLogout,
}) {
  const isExpired = user?.role !== 'admin' && user?.status === 'expired';

  return (
    <div className="page-content">
      {/* Cartão da conta */}
      <div className="card-hero" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row-center" style={{ gap: 12 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'var(--accent-soft)',
              border: '1px solid rgba(16,185,129,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#34d399',
              flexShrink: 0,
            }}
          >
            <User size={24} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.2 }}>
              {user?.name || 'Assinante'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', wordBreak: 'break-all' }}>
              {user?.email}
            </div>
          </div>
        </div>

        <div className="divider" />

        <div className="row-between">
          <span className="muted" style={{ fontSize: 13 }}>Plano atual</span>
          <span className={`badge ${isExpired ? 'badge-warning' : 'badge-accent'}`}>
            <ShieldCheck size={12} /> {user?.plan_label || 'Vitalício'}
          </span>
        </div>

        <div className="row-between">
          <span className="muted row-center" style={{ fontSize: 13 }}>
            <Calendar size={14} /> Vencimento
          </span>
          <strong style={{ fontSize: 13 }}>{formatDateBr(user?.expires_at)}</strong>
        </div>

        {isExpired && (
          <div className="alert alert-warning">
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Seu plano está vencido. Assim que a renovação for confirmada no checkout, seu acesso será reativado automaticamente.
            </span>
          </div>
        )}
      </div>

      {/* Notificações Web Push */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row-between">
          <div className="row-center">
            {pushEnabled ? <Bell size={18} color="#34d399" /> : <BellOff size={18} color="var(--text-dim)" />}
            <strong style={{ fontSize: 15 }}>Notificações Push</strong>
          </div>
          <span className={`badge ${pushEnabled ? 'badge-accent' : 'badge-neutral'}`}>
            {pushEnabled ? 'Ativo' : 'Desativado'}
          </span>
        </div>
        <p className="card-desc" style={{ marginTop: -4 }}>
          Com o Web Push ativado, você recebe dicas diárias e alertas de vencimento mesmo com o celular bloqueado e o app totalmente fechado.
        </p>

        {pushEnabled ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%' }}
              onClick={onTestPush}
            >
              <Send size={14} /> Testar Push
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              style={{ width: '100%' }}
              onClick={onDisablePush}
              disabled={pushLoading}
            >
              <BellOff size={14} /> Desativar
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onEnablePush}
            disabled={pushLoading}
          >
            <Bell size={18} /> {pushLoading ? 'Ativando...' : 'Ativar Notificações Push'}
          </button>
        )}
      </div>

      {/* Ações */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" className="btn btn-secondary" onClick={onStartTour}>
          <Sparkles size={17} color="#34d399" /> Ver Tutorial Interativo Novamente
        </button>
        <button type="button" className="btn btn-danger" onClick={onLogout}>
          <LogOut size={17} /> Sair da Conta
        </button>
      </div>

      <p style={{ textAlign: 'center', fontSize: 11.5, color: 'var(--text-dim)', margin: '4px 0 0' }}>
        Seus dados e anotações são 100% isolados e vinculados exclusivamente à sua conta.
      </p>
    </div>
  );
}
