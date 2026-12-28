import React, { useState } from 'react';
import { Copy, Check, Zap, Lock } from 'lucide-react';

export default function ShortcutsPage({ shortcuts, isLocked, onNotify }) {
  const [copiedId, setCopiedId] = useState(null);

  async function handleCopy(item) {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedId(item.id);
      onNotify?.('Atalho copiado!');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify?.('Não foi possível copiar.', 'error');
    }
  }

  return (
    <div className="page-content">
      <div>
        <h2 className="card-title" style={{ fontSize: 20 }}>Atalhos &amp; Comandos Rápidos</h2>
        <p className="card-desc">
          Toque em copiar para colar direto na busca das configurações ou no WhatsApp.
        </p>
      </div>

      {isLocked && (
        <div className="alert alert-warning">
          <Lock size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>Exibindo prévia. Renove sua assinatura para liberar todos os atalhos.</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {shortcuts.map((s) => (
          <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div className="row-between">
              <div className="row-center" style={{ gap: 6 }}>
                <Zap size={15} color="#34d399" />
                <span className="badge badge-neutral" style={{ fontSize: 10 }}>{s.category}</span>
              </div>
              <span className="badge badge-info" style={{ fontSize: 10 }}>
                {s.platform === 'ios' ? 'iPhone' : s.platform === 'android' ? 'Android' : 'Ambos'}
              </span>
            </div>

            <strong style={{ fontSize: 15 }}>{s.title}</strong>
            <div className="code-box">{s.code}</div>
            <p style={{ margin: 0, fontSize: 12.8, color: 'var(--text-muted)', lineHeight: 1.45 }}>
              {s.description}
            </p>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ alignSelf: 'flex-end' }}
              onClick={() => handleCopy(s)}
            >
              {copiedId === s.id ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
              {copiedId === s.id ? 'Copiado!' : 'Copiar atalho'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
