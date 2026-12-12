import React from 'react';
import { Loader2, Search } from 'lucide-react';

// Busca pelo nome: escolher um resultado preenche capa e informações.
const GameSearchModal = ({ searchQuery, onSearchChange, searchResults, isSearching, showResults, onSelectGame }) => (
  <div>
    <label className="field-label" htmlFor="game-search">Qual jogo você jogou?</label>
    <div className="relative">
      <Search className="w-4.5 h-4.5 w-[18px] h-[18px] absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} aria-hidden="true" />
      <input
        id="game-search"
        type="text"
        value={searchQuery}
        onChange={e => onSearchChange(e.target.value)}
        className="input-field !pl-11 !rounded-full !py-3"
        placeholder="Ex.: Zelda, Elden Ring, Hades…"
        autoComplete="off"
      />
      {isSearching && <Loader2 className="w-4 h-4 animate-spin absolute right-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--accent)' }} aria-hidden="true" />}
    </div>

    {!isSearching && searchQuery.length >= 2 && searchResults.length === 0 && showResults && (
      <p className="text-sm font-semibold mt-3 px-1" style={{ color: 'var(--muted)' }}>
        Não achei esse jogo. Sem problema: preencha o nome abaixo e guarde assim mesmo.
      </p>
    )}

    {showResults && searchResults.length > 0 && (
      <ul className="mt-3 surface overflow-hidden divide-y" style={{ borderColor: 'var(--line)' }}>
        {searchResults.map(game => (
          <li key={game.id}>
            <button
              onClick={() => onSelectGame(game)}
              className="w-full p-3 flex items-center gap-3.5 text-left transition hover:bg-[#f8efdc]"
            >
              <span className="w-11 h-[60px] shrink-0 rounded-[4px] overflow-hidden grid place-items-center" style={{ background: 'var(--paper-2)' }}>
                {game.coverImage ? (
                  <img
                    src={game.coverImage}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover"
                    onError={e => { if (game.coverFallback && e.currentTarget.src !== game.coverFallback) e.currentTarget.src = game.coverFallback; else e.currentTarget.style.display = 'none'; }}
                  />
                ) : <Search className="w-4 h-4" style={{ color: 'var(--muted)' }} aria-hidden="true" />}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-extrabold text-[15px] truncate">{game.name}</span>
                <span className="block text-[13px] font-semibold truncate" style={{ color: 'var(--muted)' }}>
                  {[game.releaseYear, game.genres?.slice(0, 2).join(', '), game.platforms?.slice(0, 3).join(', ')].filter(Boolean).join(' · ')}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default GameSearchModal;
