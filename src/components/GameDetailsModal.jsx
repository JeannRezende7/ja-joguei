import React, { useEffect, useState } from 'react';
import { Check, Clock, Heart, Pencil, Star, Trash2, Trophy, X } from 'lucide-react';
import { STATUSES } from '../data/constants';
import { playedHoursLabel } from '../utils/gameUtils';
import CoverArt from './CoverArt';
import { STATUS_ICONS } from './GameGrid';
import { useModalA11y } from '../hooks/useModalA11y';

// Folha do diário: capa, avaliação, situação, horas, favorito e anotação
// editáveis aqui mesmo; o formulário completo fica em Editar.
const GameDetailsModal = ({ game, onClose, onEdit, onDelete, onQuickStatus, onToggleFavorite, onPatch }) => {
  const containerRef = useModalA11y(onClose);
  const [notes, setNotes] = useState(game.notes || '');
  const [hours, setHours] = useState(game.hoursPlayed ?? '');
  const [minutes, setMinutes] = useState(game.minutesPlayed ?? '');
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    setNotes(game.notes || '');
    setHours(game.hoursPlayed ?? '');
    setMinutes(game.minutesPlayed ?? '');
  }, [game.id, game.notes, game.hoursPlayed, game.minutesPlayed]);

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
  const noteDirty = notes !== (game.notes || '');
  const hoursDirty = String(hours) !== String(game.hoursPlayed ?? '') || String(minutes) !== String(game.minutesPlayed ?? '');

  const saveNote = async () => {
    setSavingNote(true);
    try { await onPatch(game, { notes }, 'Anotação guardada no diário.'); }
    finally { setSavingNote(false); }
  };
  const saveHours = async () => {
    await onPatch(game, {
      hoursPlayed: hours === '' ? '' : Math.max(0, Number(hours) || 0),
      minutesPlayed: minutes === '' ? '' : Math.min(59, Math.max(0, Number(minutes) || 0))
    }, 'Horas atualizadas.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center sm:p-5" role="dialog" aria-modal="true" aria-label={`Folha de ${game.name}`}>
      <button className="absolute inset-0 w-full cursor-default" style={{ background: 'var(--overlay)' }} onClick={onClose} aria-label="Fechar" />
      <article
        ref={containerRef}
        tabIndex={-1}
        className="relative w-full sm:max-w-2xl max-h-[94vh] overflow-y-auto animate-slideUp rounded-t-[20px] sm:rounded-[20px]"
        style={{ background: 'var(--surface)', border: '1px solid var(--line)', boxShadow: 'var(--shadow-lg)' }}
      >
        <div className="p-5 sm:p-8">
          <div className="flex gap-5 sm:gap-7">
            <div className="shrink-0 w-28 sm:w-40">
              <div className="aspect-[3/4] rounded-lg overflow-hidden relative" style={{ border: '1px solid var(--line)', boxShadow: 'var(--shadow)' }}>
                <CoverArt game={game} />
              </div>
              <button
                onClick={() => onToggleFavorite(game)}
                className="btn-secondary w-full mt-4 py-2 text-[13px] flex items-center justify-center gap-1.5"
                aria-pressed={!!game.favorite}
              >
                <Heart className={`w-4 h-4 ${game.favorite ? 'fill-current' : ''}`} style={game.favorite ? { color: 'var(--accent)' } : undefined} />
                {game.favorite ? 'Favorito' : 'Favoritar'}
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow">Folha do diário</p>
                  <h2 className="text-[26px] sm:text-4xl font-black leading-[1.12] mt-1">{game.name}</h2>
                </div>
                <button onClick={onClose} className="icon-button shrink-0" aria-label="Fechar"><X className="w-4 h-4" /></button>
              </div>
              {meta && <p className="text-sm font-bold mt-2" style={{ color: 'var(--muted)' }}>{meta}</p>}

              <div className="flex items-center gap-1 mt-4" role="group" aria-label="Sua nota">
                {[1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onPatch(game, { rating: value }, `Nota ${value} de 5 guardada.`)}
                    className="transition active:scale-90 p-0.5"
                    aria-label={`Dar nota ${value} de 5`}
                    aria-pressed={game.rating === value}
                  >
                    <Star className={`w-7 h-7 ${value <= (game.rating || 0) ? 'star-on' : 'star-off'}`} />
                  </button>
                ))}
                {game.platinado && (
                  <span className="badge ml-2 flex items-center gap-1"><Trophy className="w-3 h-3" /> Platinado</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Situação do jogo">
                {STATUSES.map(status => {
                  const Icon = STATUS_ICONS[status.value];
                  return (
                    <button
                      key={status.value}
                      onClick={() => onQuickStatus(game, status.value)}
                      className={`chip flex items-center gap-1.5 ${game.status === status.value ? 'chip-active' : ''}`}
                      aria-pressed={game.status === status.value}
                    >
                      {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />} {status.label}
                    </button>
                  );
                })}
              </div>

              {(playtime || finished) && (
                <p className="text-sm font-semibold mt-5 flex flex-wrap gap-x-4 gap-y-1" style={{ color: 'var(--muted)' }}>
                  {playtime && <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" /> {playtime} jogadas</span>}
                  {finished && <span>Terminei em {finished}</span>}
                </p>
              )}

              <div className="flex items-end gap-2 mt-5">
                <div>
                  <label className="field-label !text-xs" htmlFor="detail-hours">Horas</label>
                  <input id="detail-hours" type="number" min="0" value={hours} onChange={e => setHours(e.target.value)} className="input-field !w-20 !min-h-[40px] !py-1.5" placeholder="0" />
                </div>
                <div>
                  <label className="field-label !text-xs" htmlFor="detail-minutes">Min</label>
                  <input id="detail-minutes" type="number" min="0" max="59" value={minutes} onChange={e => setMinutes(e.target.value)} className="input-field !w-20 !min-h-[40px] !py-1.5" placeholder="0" />
                </div>
                {hoursDirty && (
                  <button type="button" onClick={saveHours} className="btn-secondary px-4 py-2 text-[13px] inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Guardar horas
                  </button>
                )}
              </div>
            </div>
          </div>

          <section className="mt-7" aria-label="Suas anotações">
            <h3 className="eyebrow mb-2.5">Minha anotação</h3>
            <div className="note-sheet">
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="note-input"
                rows="3"
                placeholder="Como foi jogar? O que ficou na memória?"
                aria-label={`Anotação sobre ${game.name}`}
              />
            </div>
            {noteDirty && (
              <button type="button" onClick={saveNote} disabled={savingNote} className="btn-primary px-5 py-2.5 text-sm mt-3 inline-flex items-center gap-2 disabled:opacity-50">
                <Check className="w-4 h-4" /> {savingNote ? 'Guardando…' : 'Guardar anotação'}
              </button>
            )}
          </section>

          {game.synopsis?.trim() && (
            <section className="mt-6" aria-label="Sobre o jogo">
              <h3 className="eyebrow mb-1.5">Sobre o jogo</h3>
              <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--muted)' }}>{game.synopsis}</p>
            </section>
          )}

          <div className="flex items-center gap-3 mt-8 pt-5" style={{ borderTop: '1px solid var(--line)' }}>
            <button onClick={() => onEdit(game)} className="btn-primary px-6 py-3 text-sm flex items-center gap-2">
              <Pencil className="w-4 h-4" /> Editar tudo
            </button>
            <span className="flex-1" />
            <button
              onClick={() => onDelete(game.id)}
              className="text-sm font-extrabold flex items-center gap-1.5 px-3 py-2 rounded-full transition hover-surface"
              style={{ color: 'var(--danger)' }}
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
