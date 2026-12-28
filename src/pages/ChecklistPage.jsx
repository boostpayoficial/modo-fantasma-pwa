import React, { useMemo } from 'react';
import { CheckCircle2, Circle, ShieldCheck } from 'lucide-react';

export default function ChecklistPage({ items, checklist, onToggleItem }) {
  const doneCount = items.filter((i) => checklist[i.id]).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const grouped = useMemo(() => {
    const map = {};
    for (const item of items) {
      if (!map[item.group]) map[item.group] = [];
      map[item.group].push(item);
    }
    return Object.entries(map);
  }, [items]);

  return (
    <div className="page-content">
      <div className="card-hero">
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="badge badge-accent">
            <ShieldCheck size={12} /> Auditoria Pessoal
          </span>
          <strong style={{ color: '#34d399', fontSize: 14 }}>{pct}% Blindado</strong>
        </div>
        <h2 className="card-title" style={{ fontSize: 20 }}>Checklist de Blindagem</h2>
        <p className="card-desc">
          Cada item marcado fica salvo de forma privada e exclusiva na sua conta.
        </p>
        <div className="progress-track" style={{ marginTop: 14 }}>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
          {doneCount} de {items.length} proteções ativadas
        </div>
      </div>

      {grouped.map(([group, groupItems]) => (
        <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 className="section-title">{group}</h3>
          {groupItems.map((item) => {
            const checked = Boolean(checklist[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                className="tutorial-card"
                style={{
                  alignItems: 'center',
                  borderColor: checked ? 'rgba(16, 185, 129, 0.4)' : undefined,
                  background: checked ? 'rgba(16, 185, 129, 0.06)' : undefined,
                }}
                onClick={() => onToggleItem(item.id, !checked)}
              >
                {checked ? (
                  <CheckCircle2 size={22} color="#10b981" style={{ flexShrink: 0 }} />
                ) : (
                  <Circle size={22} color="var(--text-dim)" style={{ flexShrink: 0 }} />
                )}
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      textDecoration: checked ? 'line-through' : 'none',
                      color: checked ? 'var(--text-muted)' : 'var(--text)',
                    }}
                  >
                    {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
