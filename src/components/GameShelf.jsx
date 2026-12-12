import React from 'react';
import { Star } from 'lucide-react';
import { STATUSES } from '../data/constants';

// Lombadas de livro: cor estável por jogo, altura/largura variando um pouco,
// título vertical legível. A capa real aparece ao abrir o livro.
const SPINE_COLORS = [
  ['#7a3b2e', '#5d2a20'], ['#496b4f', '#35503a'], ['#31556e', '#223e52'],
  ['#8a5a33', '#68401f'], ['#6b4a7a', '#4e355c'], ['#9a6b2f', '#75501f'],
  ['#7a2e3f', '#5c2130'], ['#2f5d5a', '#214542'], ['#54503a', '#3e3b2a'],
  ['#93502c', '#6f3a1f']
];

export const spineFor = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return {
    colors: SPINE_COLORS[hash % SPINE_COLORS.length],
    height: 158 + (hash % 5) * 4,          // 158–174 (desktop)
    mobileHeight: 142 + (hash % 5) * 4,    // 142–158 (celular)
    width: 36 + (Math.min(name.length, 28) % 4) * 5 + (hash % 3) * 2
  };
};

const isMobile = () => typeof window !== 'undefined' && window.innerWidth <= 640;

export const BookSpine = ({ game, onOpen }) => {
  const { colors, height, mobileHeight, width } = spineFor(game.name);
  const status = STATUSES.find(item => item.value === game.status);
  return (
    <button
      type="button"
      onClick={() => onOpen(game)}
      className="book"
      style={{ width, height: isMobile() ? mobileHeight : height }}
      aria-label={`Abrir ${game.name}${status ? `, ${status.label}` : ''}`}
      title={game.name}
    >
      <span className="book-spine" style={{ background: `linear-gradient(90deg, ${colors[0]}, ${colors[1]})` }}>
        <span className="book-title" style={{ fontSize: game.name.length > 22 ? 11.5 : game.name.length > 15 ? 12.5 : undefined }}>{game.name}</span>
        <span className="book-foot">{game.platform || ''}</span>
      </span>
      {game.favorite && <span className="book-star" title="Favorito"><Star className="w-3 h-3 fill-current" /></span>}
      {game.platinado && <span className="book-platinum" title="Platinado / 100%" />}
    </button>
  );
};

export const ShelfRow = ({ games, onOpen }) => (
  <div className="shelf-board">
    <div className="books-row">
      {games.map(game => <BookSpine key={game.id} game={game} onOpen={onOpen} />)}
    </div>
  </div>
);

const ORDER = ['playing', 'completed', 'backlog', 'dropped'];

const GameShelf = ({ games, onOpen }) => {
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
        <section key={status.value} aria-label={`Prateleira ${status.label}`}>
          <div className="flex items-baseline gap-2.5 mb-3 px-1">
            <h2 className="text-xl sm:text-2xl font-bold">{status.label}</h2>
            <span className="text-[13px] font-bold" style={{ color: 'var(--muted)' }}>
              {groupGames.length} {groupGames.length === 1 ? 'jogo' : 'jogos'}
            </span>
          </div>
          <ShelfRow games={groupGames} onOpen={onOpen} />
        </section>
      ))}
    </div>
  );
};

export default GameShelf;
