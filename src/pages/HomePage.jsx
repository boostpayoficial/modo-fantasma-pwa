import React from 'react';
import {
  ChevronRight,
  Flame,
  ShieldCheck,
  Bell,
  Lock,
  Sparkles,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import TutorialCard from '../components/TutorialCard.jsx';

export default function HomePage({
  user,
  tutorials,
  progress,
  checklistItems,
  checklist,
  isLocked,
  pushEnabled,
  onEnablePush,
  onOpenTutorial,
  onGoToTab,
  onStartTour,
}) {
  const totalTutorials = tutorials.length;
  const completedCount = tutorials.filter((t) => progress[t.id]?.completed).length;
  const progressPct = totalTutorials ? Math.round((completedCount / totalTutorials) * 100) : 0;

  const chkTotal = checklistItems.length;
  const chkDone = checklistItems.filter((i) => checklist[i.id]).length;

  const featured = tutorials.filter((t) => t.featured).slice(0, 4);
  const firstName = (user?.name || '').split(' ')[0] || 'Usuário';

  return (
    <div className="page-content">
      {/* Hero Dashboard */}
      <div className="card-hero" data-tour="hero-card">
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span className={`badge ${isLocked ? 'badge-warning' : 'badge-accent'}`}>
            {isLocked ? <Lock size={11} /> : <ShieldCheck size={11} />}
            {user?.role === 'admin'
              ? 'Administrador'
              : isLocked
              ? 'Assinatura Vencida'
              : `Plano ${user?.plan_label || 'Vitalício'}`}
          </span>
          <button
            type="button"
            className="section-link"
            onClick={onStartTour}
            style={{ fontSize: 12 }}
          >
            <Sparkles size={13} /> Guia rápido
          </button>
        </div>

        <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em' }}>
          Olá, {firstName} 👋
        </h2>
        <p className="card-desc" style={{ marginTop: 4 }}>
          {isLocked
            ? 'Seu plano expirou. Renove sua assinatura para desbloquear todos os tutoriais e atualizações.'
            : 'Ative o Modo Fantasma e domine as 14 funções ocultas do WhatsApp e do seu celular.'}
        </p>

        <div style={{ marginTop: 16 }}>
          <div className="row-between" style={{ fontSize: 12, marginBottom: 6 }}>
            <span className="muted" style={{ fontWeight: 600 }}>Seu progresso geral</span>
            <strong style={{ color: '#34d399' }}>
              {completedCount}/{totalTutorials} ({progressPct}%)
            </strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* Aviso de push se ainda não ativado */}
      {!pushEnabled && (
        <button
          type="button"
          className="card"
          onClick={onEnablePush}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            textAlign: 'left',
            cursor: 'pointer',
            borderColor: 'rgba(56, 189, 248, 0.35)',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.12), rgba(17, 25, 39, 0.96))',
          }}
        >
          <div className="icon-btn accent" style={{ background: 'var(--info-soft)', borderColor: 'rgba(56,189,248,0.35)', color: '#7dd3fc' }}>
            <Bell size={19} />
          </div>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: 13.5, display: 'block' }}>Ative os alertas em tempo real</strong>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Receba dicas diárias e avisos do seu plano mesmo com o app fechado.
            </span>
          </div>
          <ChevronRight size={18} color="#7dd3fc" />
        </button>
      )}

      {/* Métricas rápidas */}
      <div className="stats-grid">
        <button
          type="button"
          className="stat-tile"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => onGoToTab('tutorials')}
        >
          <div className="row-center" style={{ color: '#34d399', marginBottom: 2 }}>
            <BookOpen size={15} />
            <span style={{ fontSize: 11.5, fontWeight: 700 }}>Tutoriais</span>
          </div>
          <span className="stat-value">{completedCount}/{totalTutorials}</span>
          <span className="stat-label">guias concluídos</span>
        </button>

        <button
          type="button"
          className="stat-tile"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => onGoToTab('checklist')}
        >
          <div className="row-center" style={{ color: '#38bdf8', marginBottom: 2 }}>
            <CheckCircle2 size={15} />
            <span style={{ fontSize: 11.5, fontWeight: 700 }}>Blindagem</span>
          </div>
          <span className="stat-value">{chkDone}/{chkTotal}</span>
          <span className="stat-label">itens ativados</span>
        </button>
      </div>

      {/* Destaques */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="section-header">
          <h3 className="section-title row-center">
            <Flame size={16} color="#f59e0b" /> Mais procurados
          </h3>
          <button
            type="button"
            className="section-link"
            onClick={() => onGoToTab('tutorials')}
          >
            Ver todos <ChevronRight size={14} />
          </button>
        </div>

        {featured.map((t) => (
          <TutorialCard
            key={t.id}
            tutorial={t}
            progress={progress[t.id]}
            onOpen={onOpenTutorial}
          />
        ))}
      </div>
    </div>
  );
}
