import React from 'react';
import { Star } from 'lucide-react';
import { STATUSES } from '../data/constants';
import CoverArt from './CoverArt';

// Vitrine (ideia A aprovada pelo Jeann): fundo escuro elegante e a capa real
// flutuando em destaque, com sombra e reflexo, como vitrine de coleção.
// Ao tocar, abre a página pautada com as anotações.
const PLATFORM_BANDS = [
  { match: /playstation|ps[1-5]|psp|vita/i, label: 'PlayStation', color: '#1f4e9e' },
  { match: /xbox/i, label: 'Xbox', color: '#2e7d32' },
  { match: /switch|nintendo|wii|gamecube|3ds|ds\b/i, label: 'Switch', color: '#c62828' },
  { match: /mobile|ios|android|celular/i, label: 'Mobile', color: '#5b4a8a' },
  { match: /pc|steam|windows|linux|mac/i, label: 'PC', color: '#2b2b30' }
];

export const platformBand = (platform = '') => {
  const band = PLATFORM_BANDS.find(item => item.match.test(platform));
  if (band) return { label: band.label, color: band.color };
  return { label: platform || 'Jogo', color: '#6b5844' };
};

const STAMP_COLORS = {
  playing: '#31556e',
  completed: '#8a5a33',
  backlog: '#7a3b4f',
  dropped: '#9a3b2e'
};

export const GameCase = ({ game, onOpen, showStamps = true, showReflection = true }) => {
  const status = STATUSES.find(item => item.value === game.status);
  const band = platformBand(game.platform);
  const meta = [band.label, game.releaseYear || null, game.rating ? `★ ${game.rating}` : null]
    .filter(Boolean).join(' · ');
  return (
    <button
      type="button"
      onClick={() => onOpen(game)}
      className="game-case"
      aria-label={`Abrir ${game.name}${status ? `, ${status.label}` : ''}`}
      title={game.name}
    >
      <span className={`case-body ${showReflection ? '' : 'case-no-reflection'}`}>
        <span className="case-cover">
          <CoverArt game={game} hidePlatform />
        </span>
        {showStamps && status && (
          <span className="case-stamp" style={{ '--stamp': STAMP_COLORS[game.status] || '#6b5844' }} aria-hidden="true">
            {status.label}
          </span>
        )}
        {game.favorite && <span className="case-star" title="Favorito"><Star className="w-3.5 h-3.5 fill-current" /></span>}
        {game.platinado && <span className="case-platinum" title="Platinado / 100%">100%</span>}
      </span>
      <span className="case-label">
        <span className="case-title">{game.name}</span>
        {meta && <span className="case-meta">{meta}</span>}
      </span>
    </button>
  );
};

export const ShelfRow = ({ games, onOpen, showStamps, showReflection }) => (
  <div className="shelf-board">
    <div className="cases-grid">
      {games.map(game => (
        <GameCase key={game.id} game={game} onOpen={onOpen} showStamps={showStamps} showReflection={showReflection} />
      ))}
    </div>
  </div>
);

const ORDER = ['playing', 'completed', 'backlog', 'dropped'];

const GameShelf = ({ games, onOpen, grouped = true, showStamps = true, showReflection = true }) => {
  if (!grouped) {
    return <ShelfRow games={games} onOpen={onOpen} showStamps={showStamps} showReflection={showReflection} />;
  }
  const groups = ORDER
    .map(value => ({
      status: STATUSES.find(s => s.value === value) || { value, label: value },
      games: games.filter(game => game.status === value)
    }))
    .filter(group => group.games.length > 0);
  const ungrouped = games.filter(game => !ORDER.includes(game.status));
  if (ungrouped.length > 0) groups.push({ status: { value: 'other', label: 'Outros' }, games: ungrouped });

  return (
    <div className="space-y-9">
      {groups.map(({ status, games: groupGames }) => (
        <section key={status.value} aria-label={`Vitrine ${status.label}`}>
          <div className="flex items-baseline gap-2.5 mb-3 px-1">
            <h2 className="text-xl sm:text-2xl font-bold page-title">{status.label}</h2>
            <span className="text-[13px] font-bold page-subtitle">
              {groupGames.length} {groupGames.length === 1 ? 'jogo' : 'jogos'}
            </span>
          </div>
          <ShelfRow games={groupGames} onOpen={onOpen} showStamps={showStamps} showReflection={showReflection} />
        </section>
      ))}
    </div>
  );
};

export default GameShelf;
