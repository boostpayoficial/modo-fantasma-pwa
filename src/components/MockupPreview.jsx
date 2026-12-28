import React from 'react';
import { Bell, Lock, ShieldCheck, Mic, EyeOff, Trash2, Zap, CheckCheck } from 'lucide-react';

export default function MockupPreview({ type }) {
  const renderBody = () => {
    switch (type) {
      case 'android-notif-history':
        return (
          <>
            <div className="mockup-statusbar">
              <span>09:42 • Configurações</span>
              <span>Histórico de notificações</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="mockup-row">
                <div className="row-center">
                  <Bell size={14} color="#34d399" />
                  <strong>Usar histórico de notificações</strong>
                </div>
                <span className="mockup-toggle" />
              </div>
              <div className="mockup-bubble">
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <strong style={{ color: '#34d399', fontSize: 12 }}>WhatsApp • João</strong>
                  <span style={{ fontSize: 10.5, color: 'var(--text-dim)' }}>09:41</span>
                </div>
                <div style={{ color: '#ecfdf5' }}>“Preciso te contar uma coisa antes...”</div>
                <div style={{ fontSize: 10.5, color: '#fbbf24', marginTop: 4 }}>
                  ⚠ Mensagem apagada no chat — preservada aqui!
                </div>
              </div>
            </div>
          </>
        );

      case 'ios-notif-preview':
        return (
          <>
            <div className="mockup-statusbar">
              <span>iOS • Central de Notificações</span>
              <span>Prévia: Sempre</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="mockup-row">
                <span>Tela Bloqueada / Central / Banners</span>
                <span className="badge badge-accent" style={{ fontSize: 10 }}>Ativo</span>
              </div>
              <div className="mockup-bubble" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)' }}>
                <div className="row-between" style={{ marginBottom: 4 }}>
                  <strong style={{ fontSize: 12 }}>WhatsApp • Maria</strong>
                  <span style={{ fontSize: 10.5, color: 'var(--text-dim)' }}>agora</span>
                </div>
                <div>“Não esquece de me ligar às 18h...”</div>
              </div>
            </div>
          </>
        );

      case 'whatsapp-signals':
        return (
          <>
            <div className="mockup-statusbar">
              <span>Checklist Técnico</span>
              <span>5 Sinais Reais</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className="mockup-row">
                <span>Lista de Transmissão (1 tique fixo)</span>
                <span className="badge badge-warning" style={{ fontSize: 10 }}>Alerta</span>
              </div>
              <div className="mockup-row">
                <span>Foto / Recado / Visto sumiram</span>
                <span className="badge badge-danger" style={{ fontSize: 10 }}>Bloqueio</span>
              </div>
              <div className="mockup-row">
                <span>Status não aparecem mais</span>
                <span className="badge badge-info" style={{ fontSize: 10 }}>Silenciado</span>
              </div>
            </div>
          </>
        );

      case 'whatsapp-privacy':
        return (
          <>
            <div className="mockup-statusbar">
              <span>WhatsApp • Privacidade</span>
              <span>Modo Fantasma</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className="mockup-row">
                <div className="row-center">
                  <EyeOff size={14} color="#34d399" />
                  <span>Visto por último e Online</span>
                </div>
                <span className="muted" style={{ fontSize: 11.5 }}>Ninguém</span>
              </div>
              <div className="mockup-row">
                <div className="row-center">
                  <CheckCheck size={14} color="var(--text-dim)" />
                  <span>Confirmações de leitura</span>
                </div>
                <span className="mockup-toggle off" />
              </div>
              <div className="mockup-row">
                <span>Quem pode adicionar em grupos</span>
                <span className="muted" style={{ fontSize: 11.5 }}>Contatos</span>
              </div>
            </div>
          </>
        );

      case 'audio-stealth':
        return (
          <>
            <div className="mockup-statusbar">
              <span>Conversa fixada: Você</span>
              <span>Microfone oculto</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="mockup-bubble">
                <div style={{ fontSize: 10.5, color: '#34d399', marginBottom: 4 }}>↳ Encaminhada para você</div>
                <div className="row-between">
                  <div className="row-center">
                    <Mic size={15} color="#34d399" />
                    <span style={{ fontSize: 12 }}>▶ ━━━━━━━━ 0:42</span>
                  </div>
                  <span className="badge badge-accent" style={{ fontSize: 10 }}>2×</span>
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
                No chat original o áudio segue sem microfone azul ✓
              </div>
            </div>
          </>
        );

      case 'chat-lock-code':
        return (
          <>
            <div className="mockup-statusbar">
              <span>Lupa do WhatsApp</span>
              <span>Código Secreto</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="mockup-row" style={{ borderColor: 'rgba(16,185,129,0.4)' }}>
                <span style={{ color: '#34d399', fontFamily: 'monospace' }}>🔍 ••••••</span>
                <span className="badge badge-accent" style={{ fontSize: 10 }}>Desbloqueado</span>
              </div>
              <div className="mockup-row">
                <div className="row-center">
                  <Lock size={14} color="#34d399" />
                  <span>Ocultar conversas trancadas</span>
                </div>
                <span className="mockup-toggle" />
              </div>
            </div>
          </>
        );

      case 'storage-cleaner':
        return (
          <>
            <div className="mockup-statusbar">
              <span>Armazenamento e dados</span>
              <span>Qualidade HD</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className="mockup-row">
                <div className="row-center">
                  <Trash2 size={14} color="#fbbf24" />
                  <span>Encaminhados com frequência</span>
                </div>
                <strong style={{ color: '#fbbf24', fontSize: 12 }}>2,4 GB</strong>
              </div>
              <div className="mockup-row">
                <span>Arquivos maiores que 5 MB</span>
                <strong style={{ color: '#f87171', fontSize: 12 }}>1,8 GB</strong>
              </div>
              <div className="mockup-row">
                <span>Qualidade de upload de mídia</span>
                <span className="badge badge-accent" style={{ fontSize: 10 }}>HD</span>
              </div>
            </div>
          </>
        );

      case 'security-2fa':
        return (
          <>
            <div className="mockup-statusbar">
              <span>WhatsApp • Segurança</span>
              <span>Blindagem</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className="mockup-row">
                <div className="row-center">
                  <ShieldCheck size={14} color="#34d399" />
                  <span>Confirmação em duas etapas</span>
                </div>
                <span className="mockup-toggle" />
              </div>
              <div className="mockup-row">
                <span>Proteger IP nas ligações</span>
                <span className="mockup-toggle" />
              </div>
              <div className="mockup-row">
                <span>Silenciar desconhecidos</span>
                <span className="mockup-toggle" />
              </div>
            </div>
          </>
        );

      case 'android-speed':
        return (
          <>
            <div className="mockup-statusbar">
              <span>Opções do desenvolvedor</span>
              <span>Fluidez 2×</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div className="mockup-row">
                <div className="row-center">
                  <Zap size={14} color="#34d399" />
                  <span>Escala de animação da janela</span>
                </div>
                <span className="badge badge-accent" style={{ fontSize: 10 }}>0,5×</span>
              </div>
              <div className="mockup-row">
                <span>Escala de transição</span>
                <span className="badge badge-accent" style={{ fontSize: 10 }}>0,5×</span>
              </div>
              <div className="mockup-row">
                <span>Duração do animator</span>
                <span className="badge badge-accent" style={{ fontSize: 10 }}>0,5×</span>
              </div>
            </div>
          </>
        );

      case 'privacy-dots':
        return (
          <>
            <div className="mockup-statusbar">
              <span>Indicadores de Hardware</span>
              <span>
                <span style={{ color: '#22c55e', fontWeight: 700 }}>● Câmera</span>{' '}
                <span style={{ color: '#f97316', fontWeight: 700 }}>● Mic</span>
              </span>
            </div>
            <div className="mockup-bubble" style={{ background: 'rgba(249,115,22,0.1)', borderColor: 'rgba(249,115,22,0.3)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#fdba74' }}>
                Puxe a barra superior para ver o app usando câmera ou microfone agora.
              </div>
            </div>
          </>
        );

      default:
        return (
          <div className="mockup-bubble">
            <div className="row-center" style={{ color: '#34d399', fontWeight: 700 }}>
              <EyeOff size={15} /> Modo Fantasma Ativo
            </div>
          </div>
        );
    }
  };

  return <div className="mockup-phone">{renderBody()}</div>;
}
