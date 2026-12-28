import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowLeft, X, Sparkles } from 'lucide-react';

const TOUR_STEPS = [
  {
    selector: '[data-tour="hero-card"]',
    tab: 'home',
    title: 'Bem-vindo ao Modo Fantasma!',
    description:
      'Aqui você acompanha seu progresso, status da assinatura e acesso rápido aos truques mais procurados.',
  },
  {
    selector: '[data-tour="nav-tutorials"]',
    tab: 'home',
    title: 'Biblioteca de 14 Tutoriais',
    description:
      'Toque aqui para explorar todos os guias passo a passo: mensagens apagadas, quem te silenciou, código secreto e muito mais.',
  },
  {
    selector: '[data-tour="nav-shortcuts"]',
    tab: 'home',
    title: 'Atalhos Rápidos',
    description:
      'Copie caminhos exatos do Android/iPhone e comandos secretos do WhatsApp com um único toque.',
  },
  {
    selector: '[data-tour="nav-checklist"]',
    tab: 'home',
    title: 'Checklist de Blindagem',
    description:
      'Marque cada ajuste de privacidade que já ativou no seu celular. Seu progresso fica salvo exclusivamente na sua conta.',
  },
  {
    selector: '[data-tour="push-btn"]',
    tab: 'home',
    title: 'Alertas e Dicas em Tempo Real',
    description:
      'Ative as notificações Web Push para receber dicas diárias e avisos da sua assinatura mesmo com o app fechado.',
  },
];

export default function InteractiveTour({ active, isAdmin, onTabChange, onFinish }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState(null);

  const steps = isAdmin
    ? [
        ...TOUR_STEPS,
        {
          selector: '[data-tour="nav-admin"]',
          tab: 'home',
          title: 'Painel do Administrador',
          description:
            'Gerencie usuários, planos, webhooks recebidos, envie Web Push em massa e reabra este tutorial quando quiser.',
        },
      ]
    : TOUR_STEPS;

  const currentStep = steps[stepIndex] || steps[0];

  useEffect(() => {
    if (!active) return;
    setStepIndex(0);
  }, [active]);

  useEffect(() => {
    if (!active || !currentStep) return;
    if (currentStep.tab) {
      onTabChange(currentStep.tab);
    }

    const updateRect = () => {
      const el = document.querySelector(currentStep.selector);
      if (el) {
        const r = el.getBoundingClientRect();
        const pad = 6;
        setRect({
          top: Math.max(6, r.top - pad),
          left: Math.max(6, r.left - pad),
          width: r.width + pad * 2,
          height: r.height + pad * 2,
          centerY: r.top + r.height / 2,
        });
      } else {
        setRect(null);
      }
    };

    const timer = setTimeout(updateRect, 140);
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [active, stepIndex, currentStep, onTabChange]);

  if (!active || !currentStep) return null;

  const isLast = stepIndex === steps.length - 1;
  const placeTop = rect ? rect.centerY > window.innerHeight * 0.56 : false;

  return (
    <div className="tour-overlay" role="dialog" aria-modal="true">
      {rect && (
        <div
          className="tour-spotlight"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
        />
      )}

      <div
        className="tour-card"
        style={
          placeTop
            ? { bottom: Math.max(96, window.innerHeight - (rect?.top || 200) + 18) }
            : { top: Math.min(window.innerHeight - 230, (rect ? rect.top + rect.height + 16 : window.innerHeight * 0.35)) }
        }
      >
        <div className="row-between">
          <span className="badge badge-accent">
            <Sparkles size={11} /> Tour {stepIndex + 1} de {steps.length}
          </span>
          <button
            type="button"
            className="section-link"
            style={{ color: 'var(--text-muted)' }}
            onClick={onFinish}
          >
            <X size={14} /> Pular
          </button>
        </div>

        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>{currentStep.title}</h3>
          <p style={{ margin: '5px 0 0', fontSize: 13.2, color: 'var(--text-muted)', lineHeight: 1.48 }}>
            {currentStep.description}
          </p>
        </div>

        <div className="row-between" style={{ marginTop: 4, gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
          >
            <ArrowLeft size={14} /> Anterior
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (isLast) {
                onFinish();
              } else {
                setStepIndex((i) => i + 1);
              }
            }}
          >
            {isLast ? 'Concluir' : 'Próximo'} <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
