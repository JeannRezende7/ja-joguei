import React from 'react';
import { BookOpen, CheckCircle2, Gamepad2, Heart, NotebookPen, PanelLeftClose, PanelLeftOpen, Settings2, Sparkles } from 'lucide-react';

// Menu lateral de divisórias saindo da lombada do livro (temática do
// ContaFechada), recolhível para dar espaço à vitrine.
export const SECTIONS = [
  { value: 'vitrine', label: 'Vitrine', icon: Sparkles, color: '#c2632f' },
  { value: 'playing', label: 'Jogando', icon: Gamepad2, color: '#31556e' },
  { value: 'completed', label: 'Terminei', icon: CheckCircle2, color: '#8a5a33' },
  { value: 'backlog', label: 'Quero jogar', icon: BookOpen, color: '#7a3b4f' },
  { value: 'favorites', label: 'Favoritos', icon: Heart, color: '#9a3b2e' },
  { value: 'notes', label: 'Anotações', icon: NotebookPen, color: '#5b4a8a' },
  { value: 'options', label: 'Opções', icon: Settings2, color: '#6b5844' }
];

const BookSidebar = ({ section, onSectionChange, collapsed, onToggleCollapsed, counts = {} }) => (
  <aside className={`book-spine ${collapsed ? 'book-spine-collapsed' : ''}`} aria-label="Menu do livro">
    <div className="spine-brand" aria-hidden="true">
      <span className="spine-brand-mark">JJ</span>
      {!collapsed && (
        <span className="spine-brand-text">
          <strong>Já Joguei</strong>
          <small>meu livro de jogos</small>
        </span>
      )}
    </div>

    <nav className="spine-tabs" aria-label="Divisórias">
      {SECTIONS.map(({ value, label, icon: Icon, color }) => {
        const active = section === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onSectionChange(value)}
            className={`spine-tab ${active ? 'spine-tab-active' : ''}`}
            style={{ '--tab': color }}
            aria-current={active ? 'page' : undefined}
            aria-label={collapsed ? label : undefined}
            title={collapsed ? label : undefined}
          >
            <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            {!collapsed && <span className="spine-tab-label">{label}</span>}
            {!collapsed && counts[value] != null && counts[value] > 0 && (
              <span className="spine-tab-count">{counts[value]}</span>
            )}
          </button>
        );
      })}
    </nav>

    <button
      type="button"
      onClick={onToggleCollapsed}
      className="spine-collapse"
      aria-expanded={!collapsed}
      aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
      title={collapsed ? 'Expandir menu' : 'Recolher menu'}
    >
      {collapsed
        ? <PanelLeftOpen className="w-[18px] h-[18px]" aria-hidden="true" />
        : <><PanelLeftClose className="w-[18px] h-[18px]" aria-hidden="true" /><span>Recolher</span></>}
    </button>
  </aside>
);

export default BookSidebar;
