import React, { useMemo, useState } from 'react';
import { Search, Heart } from 'lucide-react';
import TutorialCard from '../components/TutorialCard.jsx';

export default function TutorialsPage({ tutorials, categories, progress, onOpenTutorial }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [platform, setPlatform] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tutorials.filter((t) => {
      if (category !== 'all' && t.category !== category) return false;
      if (platform !== 'all' && t.platform !== 'both' && t.platform !== platform) return false;
      if (onlyFavorites && !progress[t.id]?.favorite) return false;
      if (q) {
        const hay = `${t.title} ${t.subtitle} ${t.summary || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tutorials, category, platform, onlyFavorites, query, progress]);

  return (
    <div className="page-content">
      <div>
        <h2 className="card-title" style={{ fontSize: 20 }}>Biblioteca de Tutoriais</h2>
        <p className="card-desc">
          Passo a passo completo com funções ocultas e dicas nativas oficiais.
        </p>
      </div>

      {/* Busca */}
      <div className="input-icon-wrap">
        <Search size={17} className="input-icon" />
        <input
          type="text"
          className="input"
          placeholder="Buscar hack, ex.: apagadas, áudio, IP..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Filtro Plataforma + Favoritos */}
      <div className="chips-scroll">
        {[
          { id: 'all', label: 'Todos os sistemas' },
          { id: 'android', label: 'Android' },
          { id: 'ios', label: 'iPhone (iOS)' },
        ].map((p) => (
          <button
            key={p.id}
            type="button"
            className={`chip ${platform === p.id ? 'active' : ''}`}
            onClick={() => setPlatform(p.id)}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          className={`chip ${onlyFavorites ? 'active' : ''}`}
          onClick={() => setOnlyFavorites((v) => !v)}
        >
          <Heart size={12} style={{ verticalAlign: -2, marginRight: 4 }} /> Favoritos
        </button>
      </div>

      {/* Filtro Categorias */}
      <div className="chips-scroll">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip ${category === c.id ? 'active' : ''}`}
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
            Nenhum tutorial encontrado para este filtro.
          </div>
        ) : (
          filtered.map((t) => (
            <TutorialCard
              key={t.id}
              tutorial={t}
              progress={progress[t.id]}
              onOpen={onOpenTutorial}
            />
          ))
        )}
      </div>
    </div>
  );
}
