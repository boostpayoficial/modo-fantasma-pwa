import React from 'react';
import { Download, Share, PlusSquare, Smartphone, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function InstallGate({ platform, deferredPrompt, onInstallClick }) {
  const isIOS = platform === 'ios';
  const isAndroid = platform === 'android';

  return (
    <div className="auth-screen">
      <div className="auth-brand">
        <img src="/logo.webp" alt="Modo Fantasma" className="auth-logo" />
        <h1 className="auth-title">Modo Fantasma</h1>
        <p className="auth-subtitle">
          Para liberar seu acesso e receber alertas em tempo real, instale o aplicativo na tela inicial do seu celular.
        </p>
      </div>

      <div className="auth-card">
        <div className="row-center" style={{ justifyContent: 'space-between' }}>
          <span className="badge badge-warning">
            <Smartphone size={12} /> Instalação obrigatória
          </span>
          <span className="badge badge-accent">
            <ShieldCheck size={12} /> App seguro
          </span>
        </div>

        <h2 className="card-title" style={{ fontSize: 18, marginTop: 2 }}>
          Instale o app para continuar
        </h2>
        <p className="card-desc" style={{ marginTop: -6 }}>
          A tela de login é liberada automaticamente assim que você abrir o <strong>Modo Fantasma</strong> pelo ícone instalado na sua tela inicial.
        </p>

        {/* Botão nativo quando suportado (Android / Chrome / Edge) */}
        {!isIOS && deferredPrompt && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onInstallClick}
          >
            <Download size={18} />
            Instalar Aplicativo Agora
          </button>
        )}

        {/* Instruções iOS (Safari) */}
        {isIOS && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="install-step">
              <span className="install-step-num">1</span>
              <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                Abra esta página no <strong>Safari</strong> e toque no ícone{' '}
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#34d399' }}>
                  Compartilhar <Share size={13} />
                </strong>{' '}
                na barra inferior.
              </div>
            </div>

            <div className="install-step">
              <span className="install-step-num">2</span>
              <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                Role as opções e toque em{' '}
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#34d399' }}>
                  Adicionar à Tela de Início <PlusSquare size={13} />
                </strong>.
              </div>
            </div>

            <div className="install-step">
              <span className="install-step-num">3</span>
              <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                Toque em <strong>Adicionar</strong> no canto superior direito e abra o app pelo novo ícone na tela inicial.
              </div>
            </div>
          </div>
        )}

        {/* Instruções Android/Desktop caso o prompt automático não tenha disparado */}
        {!isIOS && !deferredPrompt && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="install-step">
              <span className="install-step-num">1</span>
              <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                {isAndroid
                  ? 'Toque no menu de 3 pontos (⋮) no canto superior direito do Chrome.'
                  : 'Clique no ícone de instalação na barra de endereços do navegador (Chrome ou Edge).'}
              </div>
            </div>
            <div className="install-step">
              <span className="install-step-num">2</span>
              <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                Selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.
              </div>
            </div>
            <div className="install-step">
              <span className="install-step-num">3</span>
              <div style={{ fontSize: 13.5, lineHeight: 1.45 }}>
                Feche o navegador e abra o <strong>Modo Fantasma</strong> diretamente pelo ícone instalado.
              </div>
            </div>
          </div>
        )}

        <div className="divider" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row-center" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            <CheckCircle2 size={15} color="#10b981" /> Notificações push com tela bloqueada
          </div>
          <div className="row-center" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            <CheckCircle2 size={15} color="#10b981" /> Experiência nativa em tela cheia sem barra de URL
          </div>
          <div className="row-center" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            <CheckCircle2 size={15} color="#10b981" /> Carregamento instantâneo e dados isolados por conta
          </div>
        </div>
      </div>
    </div>
  );
}
