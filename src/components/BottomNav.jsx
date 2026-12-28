import React from 'react';
import { Home, BookOpen, Zap, CheckSquare, User, Shield } from 'lucide-react';

export default function BottomNav({ activeTab, onChange, isAdmin }) {
  const items = [
    { id: 'home', label: 'Início', icon: Home, tour: 'nav-home' },
    { id: 'tutorials', label: 'Tutoriais', icon: BookOpen, tour: 'nav-tutorials' },
    { id: 'shortcuts', label: 'Atalhos', icon: Zap, tour: 'nav-shortcuts' },
    { id: 'checklist', label: 'Blindagem', icon: CheckSquare, tour: 'nav-checklist' },
    isAdmin
      ? { id: 'admin', label: 'Admin', icon: Shield, tour: 'nav-admin' }
      : { id: 'profile', label: 'Perfil', icon: User, tour: 'nav-profile' },
  ];

  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => onChange(item.id)}
            data-tour={item.tour}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={21} strokeWidth={active ? 2.4 : 1.9} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
