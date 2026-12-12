import React, { useState } from 'react';
import { NotebookPen, Plus, Search, Star } from 'lucide-react';
import GameShelf from './GameShelf';
import { STATUSES, PLATFORMS } from '../data/constants';

// Tela única: a estante. Busca discreta, situações como etiquetas simples e
// o resto (plataforma/ordenar/favoritos) recolhido numa linha só.
export const ShelfView = ({
  games, filteredGames, loading, onOpen, onAdd,
  searchTerm, onSearchChange, filterStatus, onStatusChange,
  filterPlatform, onPlatformChange, sortOrder, onSortChange,
  onlyFavorites, onToggleFavorites
}) => {
  const [showNotes, setShowNotes] = useState(false);
  const notedGames = games.filter(game => game.notes?.trim());
  return (
  <main className="app-container pt-7 sm:pt-10 pb-16">
    <div className="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h2 className="text-3xl sm:text-4xl font-bold leading-tight">{showNotes ? 'Minhas anotações' : 'Minha vitrine'}</h2>
        <p className="text-sm font-semibold mt-1" style={{ color: 'var(--muted)' }}>
          {showNotes
            ? 'o que você escreveu sobre cada jogo'
            : games.length === 0
              ? 'Nenhum jogo por aqui ainda'
              : `${games.length} ${games.length === 1 ? 'jogo guardado' : 'jogos guardados'} — toque numa capa para abrir`}
        </p>
      </div>
      <label className="relative w-full sm:w-64">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} aria-hidden="true" />
        <input
          value={searchTerm}
          onChange={e => onSearchChange(e.target.value)}
          className="input-field !pl-10 !rounded-full"
          placeholder="Procurar na vitrine…"
          aria-label="Procurar jogo na vitrine"
        />
      </label>
    </div>

    <div className="flex items-center gap-2 mt-5 overflow-x-auto pb-1 scrollbar-thin" role="group" aria-label="Filtrar por situação">
      <button onClick={() => onStatusChange('all')} className={`chip ${filterStatus === 'all' ? 'chip-active' : ''}`}>Todos</button>
      {STATUSES.map(status => (
        <button
          key={status.value}
          onClick={() => onStatusChange(filterStatus === status.value ? 'all' : status.value)}
          className={`chip ${filterStatus === status.value ? 'chip-active' : ''}`}
          aria-pressed={filterStatus === status.value}
        >
          {status.label}
        </button>
      ))}
      <button
        onClick={onToggleFavorites}
        className={`chip flex items-center gap-1.5 ${onlyFavorites ? 'chip-active' : ''}`}
        aria-pressed={onlyFavorites}
      >
        <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} /> Favoritos
      </button>
      <button
        onClick={() => setShowNotes(v => !v)}
        className={`chip flex items-center gap-1.5 ${showNotes ? 'chip-active' : ''}`}
        aria-pressed={showNotes}
      >
        <NotebookPen className="w-3.5 h-3.5" /> Anotações
      </button>
      <span className="flex-1" />
      <select
        value={filterPlatform}
        onChange={e => onPlatformChange(e.target.value)}
        className="chip !py-2 bg-transparent"
        aria-label="Filtrar por plataforma"
      >
        <option value="all">Todas as plataformas</option>
        {PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
      </select>
      <select
        value={sortOrder}
        onChange={e => onSortChange(e.target.value)}
        className="chip !py-2 bg-transparent"
        aria-label="Ordenar jogos"
      >
        <option value="recent">Mais recentes</option>
        <option value="name">Nome (A–Z)</option>
        <option value="rating">Melhor nota</option>
        <option value="oldest">Mais antigos</option>
      </select>
    </div>

    <div className="mt-7">
      {showNotes ? (
        notedGames.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="text-xl font-bold">Nenhuma anotação ainda</h3>
            <p className="text-sm font-semibold mt-1" style={{ color: 'var(--muted)' }}>Abra um jogo na vitrine e conte como foi jogar.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {notedGames.map(game => (
              <button key={game.id} type="button" onClick={() => onOpen(game)} className="note-entry" aria-label={`Abrir anotações de ${game.name}`}>
                <span className="note-entry-head">
                  <strong>{game.name}</strong>
                  <span>{STATUSES.find(s => s.value === game.status)?.label || ''}{game.rating ? ` · ★ ${game.rating}` : ''}</span>
                </span>
                <span className="notebook-page note-entry-page">
                  <span className="handwritten note-entry-text">{game.notes}</span>
                </span>
              </button>
            ))}
          </div>
        )
      ) : loading ? (
        <div className="shelf-board" aria-hidden="true">
          <div className="books-row">
            {[150, 166, 142, 170, 156, 162, 148, 168].map((h, i) => (
              <div key={i} className="skeleton" style={{ width: 42, height: h }} />
            ))}
          </div>
        </div>
      ) : games.length === 0 ? (
        <div className="shelf-board text-center px-6 py-14">
          <div className="mini-spines justify-center mb-4" aria-hidden="true">
            <span style={{ height: 40, background: '#7a3b2e' }} />
            <span style={{ height: 48, background: '#496b4f' }} />
            <span style={{ height: 44, background: '#31556e' }} />
            <span style={{ height: 46, background: '#9a6b2f', transform: 'rotate(8deg)', transformOrigin: 'bottom left' }} />
          </div>
          <h3 className="text-2xl font-bold">Sua vitrine está vazia</h3>
          <p className="text-sm font-semibold mt-2 max-w-sm mx-auto" style={{ color: 'var(--muted)' }}>
            Adicione o primeiro jogo que você jogou — a capa dele fica em destaque aqui, com espaço para suas anotações.
          </p>
          <button onClick={onAdd} className="btn-primary px-6 py-3 text-sm mt-6 inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Adicionar meu primeiro jogo
          </button>
        </div>
      ) : filteredGames.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="text-xl font-bold">Nada por aqui com esse filtro</h3>
          <p className="text-sm font-semibold mt-1" style={{ color: 'var(--muted)' }}>Tente outra busca ou limpe os filtros.</p>
        </div>
      ) : (
        <GameShelf games={filteredGames} onOpen={onOpen} />
      )}
    </div>
  </main>
  );
};
