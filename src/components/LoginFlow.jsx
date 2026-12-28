import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { apiFetch, clearClientCachesForIsolation } from '../api.js';

export default function LoginFlow({ onAuthenticated }) {
  const [step, setStep] = useState('email'); // 'email' | 'password' | 'set_password'
  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckEmail(e) {
    e.preventDefault();
    setError('');
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Digite um e-mail válido.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/check-email', {
        method: 'POST',
        body: JSON.stringify({ email: trimmed }),
      });

      if (data.status === 'not_found') {
        setError(
          'Nenhuma conta encontrada para este e-mail. O cadastro público está desativado — o acesso é liberado automaticamente após a compra.'
        );
        return;
      }

      setEmail(trimmed);
      setUserName(data.name || '');
      setPassword('');
      setConfirmPassword('');

      if (data.status === 'needs_password') {
        setStep('set_password');
      } else {
        setStep('password');
      }
    } catch (err) {
      setError(err.message || 'Erro ao verificar e-mail.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    if (!password) {
      setError('Digite sua senha.');
      return;
    }

    setLoading(true);
    try {
      // Limpa qualquer cache local antes de trocar/iniciar sessão
      clearClientCachesForIsolation();
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message || 'E-mail ou senha incorretos.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSetPassword(e) {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Sua senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem. Digite exatamente a mesma senha nos dois campos.');
      return;
    }

    setLoading(true);
    try {
      clearClientCachesForIsolation();
      const data = await apiFetch('/api/auth/set-password', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          confirmPassword,
        }),
      });
      onAuthenticated(data.user);
    } catch (err) {
      setError(err.message || 'Não foi possível criar sua senha.');
    } finally {
      setLoading(false);
    }
  }

  function goBackToEmail() {
    setError('');
    setPassword('');
    setConfirmPassword('');
    setStep('email');
  }

  return (
    <div className="auth-screen">
      <div className="auth-brand">
        <img src="/logo.webp" alt="Modo Fantasma" className="auth-logo" />
        <h1 className="auth-title">Modo Fantasma</h1>
        <p className="auth-subtitle">
          Acesse seus tutoriais, atalhos ocultos e blindagem do WhatsApp com segurança total.
        </p>
      </div>

      <div className="auth-card">
        <div className="row-between">
          <span className="badge badge-accent">
            <ShieldCheck size={12} />
            {step === 'email'
              ? 'Etapa 1 de 2'
              : step === 'set_password'
              ? 'Primeiro Acesso'
              : 'Etapa 2 de 2'}
          </span>
          {step !== 'email' && (
            <button
              type="button"
              className="section-link"
              onClick={goBackToEmail}
            >
              <ArrowLeft size={14} /> Trocar e-mail
            </button>
          )}
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        {/* ETAPA 1: E-MAIL */}
        {step === 'email' && (
          <form onSubmit={handleCheckEmail} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h2 className="card-title">Entrar na sua conta</h2>
              <p className="card-desc">
                Digite o mesmo e-mail usado na compra para continuar.
              </p>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="login-email">E-mail de acesso</label>
              <div className="input-icon-wrap">
                <Mail size={18} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  placeholder="voce@exemplo.com"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : (
                <>
                  Continuar <ArrowRight size={18} />
                </>
              )}
            </button>

            <p style={{ fontSize: 12, color: 'var(--text-dim)', textAlign: 'center', margin: 0, lineHeight: 1.45 }}>
              Não há criação manual de contas. Assim que o pagamento é aprovado, seu e-mail é liberado automaticamente.
            </p>
          </form>
        )}

        {/* ETAPA 2A: SENHA EXISTENTE */}
        {step === 'password' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h2 className="card-title">
                {userName ? `Olá, ${userName.split(' ')[0]}!` : 'Digite sua senha'}
              </h2>
              <p className="card-desc" style={{ wordBreak: 'break-all' }}>
                {email}
              </p>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="login-password">Senha</label>
              <div className="input-icon-wrap">
                <Lock size={18} className="input-icon" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Mostrar senha"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : (
                <>
                  Entrar no App <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        )}

        {/* ETAPA 2B: PRIMEIRO ACESSO — CRIAR SENHA COM CONFIRMAÇÃO */}
        {step === 'set_password' && (
          <form onSubmit={handleSetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="alert alert-success">
              <Sparkles size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Compra confirmada! Como este é seu primeiro acesso, crie uma senha pessoal para proteger sua conta.
              </span>
            </div>

            <div className="field">
              <label className="field-label">E-mail</label>
              <input type="text" className="input" value={email} disabled style={{ opacity: 0.7 }} />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-password">Nova senha (mín. 6 caracteres)</label>
              <div className="input-icon-wrap">
                <Lock size={18} className="input-icon" />
                <input
                  id="new-password"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Crie sua senha"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoFocus
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Mostrar senha"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="confirm-password">Confirme sua senha</label>
              <div className="input-icon-wrap">
                <Lock size={18} className="input-icon" />
                <input
                  id="confirm-password"
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  placeholder="Repita a senha"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : (
                <>
                  Salvar senha e acessar <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
