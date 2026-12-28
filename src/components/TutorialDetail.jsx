import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  Heart,
  AlertTriangle,
  Copy,
  Check,
  Lightbulb,
  Save,
  Lock,
} from 'lucide-react';
import MockupPreview from './MockupPreview.jsx';

export default function TutorialDetail({
  tutorial,
  progress,
  note,
  onClose,
  onToggleComplete,
  onToggleFavorite,
  onSaveNote,
  onNotify,
}) {
  const [draftNote, setDraftNote] = useState(note || '');
  const [copied, setCopied] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    setDraftNote(note || '');
  }, [tutorial.id, note]);

  const completed = Boolean(progress?.completed);
  const favorite = Boolean(progress?.favorite);

  async function handleCopy(text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify?.('Copiado para a área de transferência!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify?.('Não foi possível copiar automaticamente.', 'error');
    }
  }

  async function handleSaveNote() {
    setSavingNote(true);
    try {
      await onSaveNote(tutorial.id, draftNote);
      onNotify?.('Anotação salva na sua conta!');
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />

        <div className="row-between" style={{ alignItems: 'flex-start' }}>
          <div style={{ flex: 1, paddingRight: 10 }}>
            <div className="row-center" style={{ gap: 6, marginBottom: 6 }}>
              <span className="badge badge-accent">Guia #{String(tutorial.number).padStart(2, '0')}</span>
              <span className="badge badge-neutral">{tutorial.duration}</span>
              <span className="badge badge-neutral">{tutorial.level}</span>
            </div>
            <h2 className="card-title" style={{ fontSize: 19, lineHeight: 1.25 }}>
              {tutorial.title}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={19} />
          </button>
        </div>

        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.55, margin: 0 }}>
          {tutorial.summary}
        </p>

        <MockupPreview type={tutorial.mockupType} />

        {tutorial.locked ? (
          <div className="alert alert-warning">
            <Lock size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Conteúdo bloqueado.</strong> Sua assinatura está vencida ou suspensa. Renove seu plano na aba Perfil para liberar todos os passos deste tutorial.
            </div>
          </div>
        ) : (
          <>
            {/* Ações rápidas */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}>
              <button
                type="button"
                className={`btn ${completed ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => onToggleComplete(tutorial.id, !completed)}
              >
                {completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                {completed ? 'Concluído!' : 'Marcar como concluído'}
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: favorite ? 'rgba(244,63,94,0.16)' : undefined,
                  borderColor: favorite ? 'rgba(244,63,94,0.45)' : undefined,
                }}
                onClick={() => onToggleFavorite(tutorial.id, !favorite)}
                aria-label="Favoritar"
              >
                <Heart size={20} fill={favorite ? '#f43f5e' : 'none'} color={favorite ? '#f43f5e' : 'var(--text-muted)'} />
              </button>
            </div>

            {/* Passos */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 className="section-title">Passo a passo completo</h3>
              {tutorial.steps.map((step, idx) => (
                <div key={idx} className="install-step" style={{ flexDirection: 'column', gap: 6 }}>
                  <div className="row-center" style={{ gap: 10 }}>
                    <span className="install-step-num">{idx + 1}</span>
                    <strong style={{ fontSize: 14 }}>{step.title}</strong>
                  </div>
                  <p style={{ margin: '0 0 0 36px', fontSize: 13.2, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {step.detail}
                  </p>
                  {step.tip && (
                    <div style={{ marginLeft: 36, fontSize: 12, color: '#34d399', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                      <Lightbulb size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{step.tip}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Atalho copiável */}
            {tutorial.shortcut && (
              <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="row-between">
                  <strong style={{ fontSize: 13 }}>{tutorial.shortcut.label}</strong>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleCopy(tutorial.shortcut.value)}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <div className="code-box">{tutorial.shortcut.value}</div>
                {tutorial.shortcut.hint && (
                  <span style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{tutorial.shortcut.hint}</span>
                )}
              </div>
            )}

            {/* Avisos */}
            {tutorial.warnings && tutorial.warnings.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {tutorial.warnings.map((w, i) => (
                  <div key={i} className="alert alert-warning">
                    <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Anotações pessoais isoladas */}
            <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <strong style={{ fontSize: 13 }}>Minhas anotações privadas</strong>
              <textarea
                className="textarea"
                placeholder="Salve um lembrete pessoal (ex.: qual configuração funcionou melhor no seu aparelho). Visível apenas na sua conta."
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-end' }}
                onClick={handleSaveNote}
                disabled={savingNote}
              >
                <Save size={14} /> {savingNote ? 'Salvando...' : 'Salvar anotação'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
