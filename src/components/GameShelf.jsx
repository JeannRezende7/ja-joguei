import React from 'react';
import { Star, Trophy } from 'lucide-react';
import CoverArt from './CoverArt';
import { STATUSES } from '../data/constants';

const statusAccent = {
  playing: '#38bdf8',
  completed: '#34d399',
  backlog: '#a78bfa',
  dropped: '#f87171'
};

// Um jogo em pé na prateleira: capa real (ou gerada), lombada, sombra e
// etiqueta com nome/nota abaixo da tábua.
export const ShelfGame = ({ game, onOpen, onToggleFavorite }) => {
  const status = STATUSES.find(item => item.value === game.status);
  return (
    <div className={`shelf-game ${game.archived ? 'opacity-60' : ''}`}>
      <button
        type="button"
        onClick={() => onOpen(game)}
        className="shelf-cover-button"
        aria-label={`Abrir ${game.name}${status ? `, ${status.label}` : ''}`}
      >
        <span className="shelf-spine" style={{ background: statusAccent[game.status] || '#64748b' }} aria-hidden="true" />
        <CoverArt game={game} />
        {game.platinado && (
          <span className="shelf-badge shelf-badge-platinum" title="Platinado / 100%"><Trophy className="w-3 h-3" /></span>
        )}
      </button>
      {onToggleFavorite && (
        <button
          type="button"
          onClick={() => onToggleFavorite(game)}
          className={`shelf-favorite ${game.favorite ? 'is-favorite' : ''}`}
          aria-label={game.favorite ? `Remover ${game.name} dos favoritos` : `Favoritar ${game.name}`}
          aria-pressed={!!game.favorite}
        >
          <Star className={`w-3.5 h-3.5 ${game.favorite ? 'fill-current' : ''}`} />
        </button>
      )}
      <div className="shelf-label">
        <span className="shelf-title">{game.name}</span>
        <span className="shelf-meta">
          {game.platform}{game.releaseYear ? ` · ${game.releaseYear}` : ''}
          {game.rating ? <> · <Star className="inline w-3 h-3 -mt-0.5 fill-amber-300 text-amber-300" /> {game.rating}</> : null}
        </span>
      </div>
    </div>
  );
};

// Prateleira de madeira com os jogos em pé sobre a tábua.
export const ShelfRow = ({ games, onOpen, onToggleFavorite }) => (
  <div className="shelf-row">
    <div className="shelf-games">
      {games.map(game => (
        <ShelfGame key={game.id} game={game} onOpen={onOpen} onToggleFavorite={onToggleFavorite} />
      ))}
    </div>
    <div className="shelf-plank" aria-hidden="true" />
  </div>
);

// Biblioteca em estante, agrupada por situação (respeita busca/filtros já
// aplicados na lista recebida).
const GameShelf = ({ games, onOpen, onToggleFavorite }) => {
  const groups = STATUSES
    .map(status => ({ status, games: games.filter(game => game.status === status.value) }))
    .filter(group => group.games.length > 0);
  const ungrouped = games.filter(game => !STATUSES.some(status => status.value === game.status));
  if (ungrouped.length > 0) groups.push({ status: { value: 'other', label: 'Outros' }, games: ungrouped });

  return (
    <div className="space-y-10">
      {groups.map(({ status, games: groupGames }) => (
        <section key={status.value} aria-label={`Prateleira ${status.label}`}>
          <div className="flex items-baseline gap-2.5 mb-3">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0 self-center" style={{ background: statusAccent[status.value] || '#64748b' }} aria-hidden="true" />
            <h2 className="retro-section-title text-white">{status.label}</h2>
            <span className="text-xs font-bold text-slate-500">{groupGames.length} {groupGames.length === 1 ? 'jogo' : 'jogos'}</span>
          </div>
          <ShelfRow games={groupGames} onOpen={onOpen} onToggleFavorite={onToggleFavorite} />
        </section>
      ))}
    </div>
  );
};

export default GameShelf;
