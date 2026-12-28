import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  Search,
  Edit3,
  Plus,
  Bell,
  Webhook,
  Sparkles,
  Trash2,
  X,
  RefreshCw,
  LogOut,
  Send,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { apiFetch } from '../api.js';

const PLAN_OPTIONS = [
  { value: 'monthly', label: 'Mensal' },
  { value: 'quarterly', label: 'Trimestral' },
  { value: 'annual', label: 'Anual' },
  { value: 'lifetime', label: 'Vitalício' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Ativo' },
  { value: 'expired', label: 'Vencido' },
  { value: 'suspended', label: 'Suspenso' },
];

function formatDateBr(iso) {
  if (!iso) return 'Nunca expira';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function toDateInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export default function AdminPanel({ onStartTour, onNotify, onLogout, onTestPush }) {
  const [section, setSection] = useState('users'); // 'users' | 'webhooks' | 'push'
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');

  const [editingUser, setEditingUser] = useState(null);
  const [creatingUser, setCreatingUser] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    plan: 'monthly',
    status: 'active',
    expires_at: '',
    reset_password: false,
  });

  const [pushForm, setPushForm] = useState({
    target: 'expired',
    title: '⚠️ Renove seu acesso — Modo Fantasma',
    body: 'Seu plano venceu. Renove agora para liberar todos os tutoriais atualizados!',
  });
  const [sendingPush, setSendingPush] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('q', search.trim());
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (planFilter !== 'all') qs.set('plan', planFilter);

      const [statsRes, usersRes] = await Promise.all([
        apiFetch('/api/admin/stats'),
        apiFetch(`/api/admin/users?${qs.toString()}`),
      ]);
      setStats(statsRes);
      setUsers(usersRes.users || []);
    } catch (err) {
      onNotify?.(err.message || 'Erro ao carregar dados do admin.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, planFilter, onNotify]);

  const loadWebhooks = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/webhooks');
      setWebhooks(res.logs || []);
    } catch (err) {
      onNotify?.(err.message || 'Erro ao carregar webhooks.', 'error');
    }
  }, [onNotify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (section === 'webhooks') {
      loadWebhooks();
    }
  }, [section, loadWebhooks]);

  function openEdit(user) {
    setCreatingUser(false);
    setEditingUser(user);
    setFormState({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      plan: user.plan || 'lifetime',
      status: user.raw_status || user.status || 'active',
      expires_at: toDateInputValue(user.expires_at),
      reset_password: false,
    });
  }

  function openCreate() {
    setEditingUser(null);
    setCreatingUser(true);
    setFormState({
      name: '',
      email: '',
      phone: '',
      plan: 'monthly',
      status: 'active',
      expires_at: '',
      reset_password: false,
    });
  }

  function closeModal() {
    setEditingUser(null);
    setCreatingUser(false);
  }

  async function handleSaveUser(e) {
    e.preventDefault();
    try {
      if (creatingUser) {
        await apiFetch('/api/admin/users', {
          method: 'POST',
          body: JSON.stringify({
            name: formState.name,
            email: formState.email,
            phone: formState.phone,
            plan: formState.plan,
            status: formState.status,
            expires_at: formState.plan === 'lifetime' ? null : formState.expires_at || undefined,
          }),
        });
        onNotify?.('Usuário cadastrado! Ele criará a senha no primeiro login.');
      } else if (editingUser) {
        await apiFetch(`/api/admin/users/${editingUser.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: formState.name,
            email: formState.email,
            phone: formState.phone,
            plan: formState.plan,
            status: formState.status,
            expires_at: formState.plan === 'lifetime' ? null : formState.expires_at || '',
            reset_password: formState.reset_password,
          }),
        });
        onNotify?.('Usuário atualizado com sucesso!');
      }
      closeModal();
      loadData();
    } catch (err) {
      onNotify?.(err.message || 'Erro ao salvar usuário.', 'error');
    }
  }

  async function handleDeleteUser(user) {
    if (!window.confirm(`Tem certeza que deseja excluir ${user.email}?`)) return;
    try {
      await apiFetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      onNotify?.('Usuário excluído.');
      closeModal();
      loadData();
    } catch (err) {
      onNotify?.(err.message || 'Erro ao excluir usuário.', 'error');
    }
  }

  async function handleBroadcast(e) {
    e.preventDefault();
    setSendingPush(true);
    try {
      const res = await apiFetch('/api/admin/push/broadcast', {
        method: 'POST',
        body: JSON.stringify(pushForm),
      });
      onNotify?.(`Push enviado: ${res.sent} entregue(s), ${res.failed} falha(s).`);
    } catch (err) {
      onNotify?.(err.message || 'Erro ao enviar push.', 'error');
    } finally {
      setSendingPush(false);
    }
  }

  async function handleRunCron() {
    try {
      const res = await apiFetch('/api/admin/push/run-cron', { method: 'POST' });
      onNotify?.(`Ciclo executado: ${res.renewalSent} renovação, ${res.tipsSent} dica(s).`);
    } catch (err) {
      onNotify?.(err.message || 'Erro ao executar ciclo.', 'error');
    }
  }

  return (
    <div className="page-content">
      {/* Cabeçalho Admin */}
      <div className="card-hero" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row-between">
          <div>
            <span className="badge badge-accent">Painel Administrador</span>
            <h2 className="card-title" style={{ fontSize: 20, marginTop: 8 }}>Gestão do Aplicativo</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={loadData}
            aria-label="Atualizar"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ width: '100%' }}
            onClick={onStartTour}
          >
            <Sparkles size={15} /> Testar Tutorial
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={onLogout}
          >
            <LogOut size={15} /> Sair
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-tile">
            <span className="stat-value">{stats.totalUsers}</span>
            <span className="stat-label">Assinantes totais</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value" style={{ color: '#34d399' }}>{stats.active}</span>
            <span className="stat-label">Planos ativos</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value" style={{ color: '#f87171' }}>{stats.expired}</span>
            <span className="stat-label">Planos vencidos</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value" style={{ color: '#38bdf8' }}>{stats.pushSubs}</span>
            <span className="stat-label">Dispositivos Push</span>
          </div>
        </div>
      )}

      {/* Abas internas do Admin */}
      <div className="chips-scroll">
        <button
          type="button"
          className={`chip ${section === 'users' ? 'active' : ''}`}
          onClick={() => setSection('users')}
        >
          <Users size={13} style={{ verticalAlign: -2, marginRight: 4 }} /> Usuários
        </button>
        <button
          type="button"
          className={`chip ${section === 'push' ? 'active' : ''}`}
          onClick={() => setSection('push')}
        >
          <Bell size={13} style={{ verticalAlign: -2, marginRight: 4 }} /> Web Push
        </button>
        <button
          type="button"
          className={`chip ${section === 'webhooks' ? 'active' : ''}`}
          onClick={() => setSection('webhooks')}
        >
          <Webhook size={13} style={{ verticalAlign: -2, marginRight: 4 }} /> Webhooks
        </button>
      </div>

      {/* SEÇÃO: USUÁRIOS */}
      {section === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="row-between">
            <h3 className="section-title">Assinantes ({users.length})</h3>
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
              <Plus size={15} /> Novo
            </button>
          </div>

          <div className="input-icon-wrap">
            <Search size={17} className="input-icon" />
            <input
              type="text"
              className="input"
              placeholder="Buscar por nome, e-mail ou telefone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <select
              className="select"
              style={{ minHeight: 40, fontSize: 13 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos os status</option>
              <option value="active">Ativos</option>
              <option value="expired">Vencidos</option>
              <option value="suspended">Suspensos</option>
            </select>
            <select
              className="select"
              style={{ minHeight: 40, fontSize: 13 }}
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
            >
              <option value="all">Todos os planos</option>
              <option value="monthly">Mensal</option>
              <option value="quarterly">Trimestral</option>
              <option value="annual">Anual</option>
              <option value="lifetime">Vitalício</option>
            </select>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 28 }}>
              <span className="spinner" />
            </div>
          ) : users.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
              Nenhum usuário encontrado com esses filtros.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {users.map((u) => (
                <div key={u.id} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row-center" style={{ gap: 6, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14.5 }}>{u.name || 'Sem nome'}</strong>
                        {u.role === 'admin' && <span className="badge badge-info" style={{ fontSize: 10 }}>Admin</span>}
                        <span
                          className={`badge ${
                            u.status === 'active'
                              ? 'badge-accent'
                              : u.status === 'expired'
                              ? 'badge-warning'
                              : 'badge-danger'
                          }`}
                          style={{ fontSize: 10 }}
                        >
                          {u.status === 'active' ? 'Ativo' : u.status === 'expired' ? 'Vencido' : 'Suspenso'}
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', wordBreak: 'break-all', marginTop: 2 }}>
                        {u.email}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 36, height: 36 }}
                      onClick={() => openEdit(u)}
                      aria-label="Editar usuário"
                    >
                      <Edit3 size={16} />
                    </button>
                  </div>

                  <div className="row-center" style={{ flexWrap: 'wrap', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span className="badge badge-neutral" style={{ fontSize: 10.5 }}>
                      Plano: {u.plan_label}
                    </span>
                    <span>Venc.: <strong>{formatDateBr(u.expires_at)}</strong></span>
                    <span>• Push: <strong>{u.push_devices}</strong></span>
                    <span>• Senha: <strong>{u.has_password ? 'Definida' : 'Pendente'}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SEÇÃO: WEB PUSH */}
      {section === 'push' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 className="section-title">Disparar Web Push Manual</h3>
            <p className="card-desc" style={{ marginTop: -6 }}>
              As notificações automáticas rodam via cron 3×/dia (09h, 14h e 19h — horário de Brasília).
            </p>

            <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label className="field-label">Público-alvo</label>
                <select
                  className="select"
                  value={pushForm.target}
                  onChange={(e) => setPushForm((p) => ({ ...p, target: e.target.value }))}
                >
                  <option value="expired">Apenas planos vencidos</option>
                  <option value="active">Apenas planos ativos</option>
                  <option value="all">Todos os usuários</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Título</label>
                <input
                  className="input"
                  value={pushForm.title}
                  onChange={(e) => setPushForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label">Mensagem</label>
                <textarea
                  className="textarea"
                  value={pushForm.body}
                  onChange={(e) => setPushForm((p) => ({ ...p, body: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={sendingPush}>
                <Send size={16} /> {sendingPush ? 'Enviando...' : 'Enviar Notificação Push'}
              </button>
            </form>

            <div className="divider" />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={onTestPush}>
                <Bell size={14} /> Testar no meu
              </button>
              <button type="button" className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleRunCron}>
                <RefreshCw size={14} /> Rodar Cron Agora
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEÇÃO: WEBHOOKS */}
      {section === 'webhooks' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <strong style={{ fontSize: 13.5 }}>Endpoint do Webhook (Checkout)</strong>
            <div className="code-box">POST {window.location.origin}/api/webhook/checkout</div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Se o JSON não enviar o período da assinatura, o usuário será cadastrado como <strong>Vitalício</strong> e definirá a senha no primeiro login.
            </span>
          </div>

          {webhooks.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
              Nenhum webhook recebido ainda.
            </div>
          ) : (
            webhooks.map((w) => (
              <div key={w.id} className="card" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="row-between">
                  <span className="badge badge-accent" style={{ fontSize: 10 }}>{w.event || 'webhook'}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>{w.created_at}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{w.customer_email || '—'}</div>
                <div className="row-center" style={{ fontSize: 11.5, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                  <span>Pedido: #{w.order_id || '—'}</span>
                  <span>• Plano: {w.plan}</span>
                  <span>• Resultado: <strong style={{ color: '#34d399' }}>{w.result}</strong></span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* MODAL EDITAR / CRIAR USUÁRIO */}
      {(editingUser || creatingUser) && (
        <div className="sheet-backdrop" onClick={closeModal}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="row-between">
              <h3 className="card-title">{creatingUser ? 'Novo Assinante' : 'Editar Assinante'}</h3>
              <button type="button" className="icon-btn" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label className="field-label">Nome</label>
                <input
                  className="input"
                  value={formState.name}
                  onChange={(e) => setFormState((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nome completo"
                />
              </div>

              <div className="field">
                <label className="field-label">E-mail</label>
                <input
                  type="email"
                  className="input"
                  value={formState.email}
                  onChange={(e) => setFormState((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>

              <div className="field">
                <label className="field-label">Telefone / WhatsApp</label>
                <input
                  className="input"
                  value={formState.phone}
                  onChange={(e) => setFormState((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="5511999998888"
                />
              </div>

              {editingUser?.role !== 'admin' && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field">
                      <label className="field-label">Plano</label>
                      <select
                        className="select"
                        value={formState.plan}
                        onChange={(e) => setFormState((f) => ({ ...f, plan: e.target.value }))}
                      >
                        {PLAN_OPTIONS.map((p) => (
                          <option key={p.value} value={p.value}>{p.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label className="field-label">Status</label>
                      <select
                        className="select"
                        value={formState.status}
                        onChange={(e) => setFormState((f) => ({ ...f, status: e.target.value }))}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {formState.plan !== 'lifetime' && (
                    <div className="field">
                      <label className="field-label">Data de vencimento (deixe vazio para recalcular pelo plano)</label>
                      <input
                        type="date"
                        className="input"
                        value={formState.expires_at}
                        onChange={(e) => setFormState((f) => ({ ...f, expires_at: e.target.value }))}
                      />
                    </div>
                  )}

                  {editingUser && (
                    <label className="install-step" style={{ cursor: 'pointer', alignItems: 'center' }}>
                      <input
                        type="checkbox"
                        checked={formState.reset_password}
                        onChange={(e) => setFormState((f) => ({ ...f, reset_password: e.target.checked }))}
                        style={{ width: 18, height: 18, accentColor: '#10b981' }}
                      />
                      <div style={{ fontSize: 13 }}>
                        <strong className="row-center" style={{ gap: 5 }}>
                          <KeyRound size={14} color="#34d399" /> Resetar senha do usuário
                        </strong>
                        <span className="muted" style={{ fontSize: 12 }}>
                          Desconecta sessões atuais e pede nova senha no próximo login.
                        </span>
                      </div>
                    </label>
                  )}
                </>
              )}

              <button type="submit" className="btn btn-primary">
                <CheckCircle2 size={18} /> {creatingUser ? 'Criar Assinante' : 'Salvar Alterações'}
              </button>

              {editingUser && editingUser.role !== 'admin' && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleDeleteUser(editingUser)}
                >
                  <Trash2 size={16} /> Excluir Usuário
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
