import React from 'react';
import { Bookmark, Check, Gamepad2, Heart, Star, Trophy, X } from 'lucide-react';
import { STATUSES } from '../data/constants';
import CoverArt from './CoverArt';

// Conjunto de ícones de situação do Diário de Jogos.
export const STATUS_ICONS = {
  playing: Gamepad2,
  completed: Check,
  backlog: Bookmark,
  dropped: X
};

export const Stars = ({ rating = 0, size = 13 }) => (
  <span className="stars-row" aria-label={`Nota ${rating || 0} de 5`}>
    {[1, 2, 3, 4, 5].map(value => (
      <Star
        key={value}
        style={{ width: size, height: size }}
        className={value <= (rating || 0) ? 'star-on' : 'star-off'}
        aria-hidden="true"
      />
    ))}
  </span>
);

export const CoverCard = ({ game, onOpen }) => {
  const status = STATUSES.find(item => item.value === game.status);
  const StatusIcon = STATUS_ICONS[game.status];
  const meta = [game.platform, game.releaseYear || null].filter(Boolean).join(' · ');
  return (
    <button
      type="button"
      onClick={() => onOpen(game)}
      className="cover-card"
      aria-label={`Abrir ${game.name}${status ? `, ${status.label}` : ''}`}
      title={game.name}
    >
      <span className="cover-frame">
        <CoverArt game={game} hidePlatform />
        {StatusIcon && (
          <span className={`status-badge status-${game.status}`} title={status?.label} aria-hidden="true">
            <StatusIcon className="w-3.5 h-3.5" strokeWidth={2.6} />
          </span>
        )}
        {game.favorite && (
          <span className="cover-favorite" title="Favorito" aria-hidden="true">
            <Heart className="w-3.5 h-3.5 fill-current" />
          </span>
        )}
        {game.platinado && (
          <span className="cover-platinum" title="Platinado / 100%">
            <Trophy className="w-3 h-3 inline -mt-0.5" /> 100%
          </span>
        )}
      </span>
      <span className="cover-title">{game.name}</span>
      {meta && <span className="cover-meta">{meta}</span>}
      <Stars rating={game.rating} />
    </button>
  );
};

const GameGrid = ({ games, onOpen }) => (
  <div className="cover-grid">
    {games.map(game => <CoverCard key={game.id} game={game} onOpen={onOpen} />)}
  </div>
);

export default GameGrid;
