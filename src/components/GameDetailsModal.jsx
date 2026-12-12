import React from 'react';
import { Clock, Pencil, Star, Trash2, Trophy, X } from 'lucide-react';
import { STATUSES } from '../data/constants';
import { playedHoursLabel } from '../utils/gameUtils';
import CoverArt from './CoverArt';
import { useModalA11y } from '../hooks/useModalA11y';

// O livro aberto: capa real, o essencial do jogo e as anotações em página
// pautada. Editar/excluir discretos no rodapé.
const GameDetailsModal = ({ game, onClose, onEdit, onDelete, onQuickStatus, onToggleFavorite }) => {
  const containerRef = useModalA11y(onClose);
  const playtime = playedHoursLabel(game);
  const finished = game.dateFinished
    ? new Date(`${game.dateFinished}T12:00:00`).toLocaleDateString('pt-BR')
    : null;
  const meta = [
    game.releaseYear ? String(game.releaseYear) : null,
    game.platform,
    game.tags?.length ? game.tags.join(', ') : null,
    game.developer || null
  ].filter(Boolean).join(' · ');

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center sm:p-5" role="dialog" aria-modal="true" aria-label={`Livro de ${game.name}`}>
      <button className="absolute inset-0 w-full cursor-default" style={{ background: 'rgba(52,38,26,.55)' }} onClick={onClose} aria-label="Fechar" />
      <article
        ref={containerRef}
        tabIndex={-1}
        className="relative w-full sm:max-w-2xl max-h-[94vh] overflow-y-auto animate-slideUp rounded-t-[22px] sm:rounded-[22px]"
        style={{ background: 'var(--paper)', border: '1px solid var(--line)', boxShadow: '0 30px 70px rgba(64,40,18,.35)' }}
      >
        <div className="p-5 sm:p-8">
          <div className="flex gap-5 sm:gap-7">
            <div className="shrink-0 w-28 sm:w-40">
              <div className="relative aspect-[3/4] rounded-[6px] overflow-hidden -rotate-1" style={{ boxShadow: '6px 12px 24px rgba(64,40,18,.35), inset 0 0 0 1px rgba(0,0,0,.15)' }}>
                <CoverArt game={game} />
                <span
                  className="case-stamp"
                  style={{ '--stamp': { playing: '#31556e', completed: '#8a5a33', backlog: '#7a3b4f', dropped: '#9a3b2e' }[game.status] || '#6b5844' }}
                  aria-hidden="true"
                >
                  {STATUSES.find(s => s.value === game.status)?.label || ''}
                </span>
              </div>
              <button
                onClick={() => onToggleFavorite(game)}
                className="btn-secondary w-full mt-4 py-2 text-[13px] flex items-center justify-center gap-1.5"
                aria-pressed={!!game.favorite}
              >
                <Star className={`w-4 h-4 ${game.favorite ? 'fill-amber-500 text-amber-500' : ''}`} />
                {game.favorite ? 'Favorito' : 'Favoritar'}
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[26px] sm:text-4xl font-bold leading-[1.12]">{game.name}</h2>
                <button onClick={onClose} className="icon-button shrink-0" aria-label="Fechar"><X className="w-4 h-4" /></button>
              </div>
              {meta && <p className="text-sm font-bold mt-2" style={{ color: 'var(--muted)' }}>{meta}</p>}

              <div className="flex items-center gap-1 mt-4" aria-label={`Sua nota: ${game.rating || 0} de 5`}>
                {[1, 2, 3, 4, 5].map(value => (
                  <Star
                    key={value}
                    className={`w-6 h-6 ${value <= (game.rating || 0) ? 'fill-amber-500 text-amber-500' : ''}`}
                    style={value <= (game.rating || 0) ? undefined : { color: '#d8c6a4' }}
                  />
                ))}
                {game.platinado && (
                  <span className="badge ml-2 flex items-center gap-1"><Trophy className="w-3 h-3" /> Platinado</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Situação do jogo">
                {STATUSES.map(status => (
                  <button
                    key={status.value}
                    onClick={() => onQuickStatus(game, status.value)}
                    className={`chip ${game.status === status.value ? 'chip-active' : ''}`}
                    aria-pressed={game.status === status.value}
                  >
                    {status.label}
                  </button>
                ))}
              </div>

              {(playtime || finished) && (
                <p className="text-sm font-semibold mt-5 flex flex-wrap gap-x-4 gap-y-1" style={{ color: 'var(--muted)' }}>
                  {playtime && <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" /> {playtime} jogadas</span>}
                  {finished && <span>Terminei em {finished}</span>}
                </p>
              )}
            </div>
          </div>

          <section className="mt-7" aria-label="Suas anotações">
            <h3 className="eyebrow mb-2.5">Minhas anotações</h3>
            <div className="notebook-page">
              {game.notes?.trim() ? (
                <p className="handwritten text-[22px] whitespace-pre-wrap">{game.notes}</p>
              ) : (
                <p className="handwritten text-[22px]" style={{ color: '#a89478' }}>
                  Ainda não anotei nada aqui… toque em editar e conte como foi jogar.
                </p>
              )}
            </div>
          </section>

          {game.synopsis?.trim() && (
            <section className="mt-6" aria-label="Sobre o jogo">
              <h3 className="eyebrow mb-1.5">Sobre o jogo</h3>
              <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--muted)' }}>{game.synopsis}</p>
            </section>
          )}

          <div className="flex items-center gap-3 mt-8 pt-5" style={{ borderTop: '1px solid var(--line)' }}>
            <button onClick={() => onEdit(game)} className="btn-primary px-6 py-3 text-sm flex items-center gap-2">
              <Pencil className="w-4 h-4" /> Editar
            </button>
            <span className="flex-1" />
            <button
              onClick={() => onDelete(game.id)}
              className="text-sm font-extrabold flex items-center gap-1.5 px-3 py-2 rounded-full hover:bg-[#fbe9e2] transition"
              style={{ color: '#9a3b1e' }}
            >
              <Trash2 className="w-4 h-4" /> Excluir
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};

export default GameDetailsModal;
