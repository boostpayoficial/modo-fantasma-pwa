import React from 'react';
import { Check, Clock, Lock, Heart, ChevronRight } from 'lucide-react';

const PLATFORM_LABELS = {
  android: 'Android',
  ios: 'iPhone',
  both: 'Android & iOS',
};

export default function TutorialCard({ tutorial, progress, onOpen }) {
  const done = Boolean(progress?.completed);
  const fav = Boolean(progress?.favorite);
  const locked = Boolean(tutorial.locked);

  return (
    <button
      type="button"
      className={`tutorial-card ${done ? 'completed' : ''}`}
      onClick={() => onOpen(tutorial)}
    >
      <div className={`tutorial-num ${done ? 'done' : ''} ${locked ? 'locked' : ''}`}>
        {locked ? <Lock size={16} /> : done ? <Check size={18} strokeWidth={2.8} /> : String(tutorial.number).padStart(2, '0')}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="row-center" style={{ flexWrap: 'wrap', gap: 6, marginBottom: 5 }}>
          <span className={`badge ${tutorial.platform === 'ios' ? 'badge-info' : tutorial.platform === 'android' ? 'badge-accent' : 'badge-neutral'}`} style={{ padding: '2px 8px', fontSize: 10 }}>
            {PLATFORM_LABELS[tutorial.platform] || 'Todos'}
          </span>
          <span className="row-center dim" style={{ fontSize: 11, gap: 3 }}>
            <Clock size={11} /> {tutorial.duration}
          </span>
          {tutorial.level && (
            <span className="dim" style={{ fontSize: 11, fontWeight: 600 }}>• {tutorial.level}</span>
          )}
          {fav && <Heart size={12} fill="#f43f5e" color="#f43f5e" />}
        </div>

        <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.3, color: 'var(--text)' }}>
          {tutorial.title}
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.4, marginTop: 4 }}>
          {tutorial.subtitle}
        </div>
      </div>

      <ChevronRight size={18} color="var(--text-dim)" style={{ flexShrink: 0, alignSelf: 'center' }} />
    </button>
  );
}
