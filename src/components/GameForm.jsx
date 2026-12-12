import React, { useState } from 'react';
import { ChevronDown, Star, X } from 'lucide-react';
import { PLATFORMS, STATUSES, TAG_OPTIONS } from '../data/constants';
import CoverArt from './CoverArt';

// Só o essencial na frente; o resto fica recolhido em "mais detalhes".
const GameForm = ({ formData, onChange, onToggleTag }) => {
  const [more, setMore] = useState(false);
  const set = patch => onChange({ ...formData, ...patch });

  return (
    <div className="space-y-5">
      <div className="flex gap-4">
        <div className="shrink-0 w-24">
          <div className="aspect-[3/4] rounded-[6px] overflow-hidden -rotate-1" style={{ boxShadow: '5px 10px 20px rgba(64,40,18,.3)' }}>
            <CoverArt game={{ name: formData.name || 'Novo jogo', platform: formData.platform, coverImage: formData.coverImage }} />
          </div>
          {formData.coverImage && (
            <button type="button" onClick={() => set({ coverImage: '' })} className="text-xs font-extrabold mt-2 inline-flex items-center gap-1" style={{ color: 'var(--muted)' }}>
              <X className="w-3 h-3" /> tirar capa
            </button>
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-4">
          <div>
            <label className="field-label" htmlFor="game-name">Nome do jogo</label>
            <input id="game-name" value={formData.name} onChange={e => set({ name: e.target.value })} className="input-field" placeholder="Nome do jogo" />
          </div>
          <div>
            <span className="field-label">Situação</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Situação do jogo">
              {STATUSES.map(status => (
                <button
                  key={status.value}
                  type="button"
                  onClick={() => set({ status: status.value })}
                  className={`chip ${formData.status === status.value ? 'chip-active' : ''}`}
                  aria-pressed={formData.status === status.value}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="field-label" htmlFor="game-platform">Onde joguei</label>
          <select id="game-platform" value={formData.platform} onChange={e => set({ platform: e.target.value })} className="input-field">
            {PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
          </select>
        </div>
        <div>
          <span className="field-label">Minha nota</span>
          <div className="flex gap-1 pt-1" role="group" aria-label="Minha nota">
            {[1, 2, 3, 4, 5].map(rating => (
              <button key={rating} type="button" onClick={() => set({ rating })} className="transition active:scale-90" aria-label={`Nota ${rating} de 5`} aria-pressed={formData.rating === rating}>
                <Star className={`w-7 h-7 ${rating <= formData.rating ? 'fill-amber-500 text-amber-500' : ''}`} style={rating <= formData.rating ? undefined : { color: '#d8c6a4' }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="game-notes">Minhas anotações</label>
        <textarea
          id="game-notes"
          value={formData.notes || ''}
          onChange={e => set({ notes: e.target.value })}
          className="input-field handwritten !text-[21px] resize-none"
          rows="3"
          placeholder="Como foi jogar? O que ficou na memória?"
        />
      </div>

      <button
        type="button"
        onClick={() => setMore(v => !v)}
        className="text-sm font-extrabold inline-flex items-center gap-1.5"
        style={{ color: 'var(--accent)' }}
        aria-expanded={more}
      >
        Mais detalhes <ChevronDown className={`w-4 h-4 transition ${more ? 'rotate-180' : ''}`} />
      </button>

      {more && (
        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label" htmlFor="game-hours">Horas jogadas</label>
              <div className="flex gap-2">
                <input id="game-hours" type="number" min="0" value={formData.hoursPlayed ?? ''} onChange={e => set({ hoursPlayed: e.target.value ? Number(e.target.value) : '' })} className="input-field" placeholder="Horas" />
                <input type="number" min="0" max="59" value={formData.minutesPlayed ?? ''} onChange={e => set({ minutesPlayed: e.target.value ? Number(e.target.value) : '' })} className="input-field" placeholder="Min" aria-label="Minutos jogados" />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="game-finished">Quando terminei</label>
              <input id="game-finished" type="date" value={formData.dateFinished || ''} onChange={e => set({ dateFinished: e.target.value })} className="input-field" />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer font-bold text-sm">
            <input type="checkbox" checked={!!formData.platinado} onChange={e => set({ platinado: e.target.checked })} className="w-5 h-5" style={{ accentColor: 'var(--accent)' }} />
            Platinei / fiz 100%
          </label>

          <div>
            <span className="field-label">Gêneros</span>
            <div className="flex flex-wrap gap-2">
              {TAG_OPTIONS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onToggleTag(tag)}
                  className={`chip ${(formData.tags || []).includes(tag) ? 'chip-active' : ''}`}
                  aria-pressed={(formData.tags || []).includes(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label" htmlFor="game-year">Ano de lançamento</label>
              <input id="game-year" type="number" min="1950" max="2100" value={formData.releaseYear || ''} onChange={e => set({ releaseYear: e.target.value ? Number(e.target.value) : '' })} className="input-field" placeholder="Ex.: 2017" />
            </div>
            <div>
              <label className="field-label" htmlFor="game-dev">Desenvolvedora</label>
              <input id="game-dev" value={formData.developer || ''} onChange={e => set({ developer: e.target.value })} className="input-field" placeholder="Ex.: Nintendo" />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="game-cover">Endereço da capa <span className="font-semibold" style={{ color: 'var(--muted)' }}>(opcional)</span></label>
            <input id="game-cover" type="url" value={formData.coverImage || ''} onChange={e => set({ coverImage: e.target.value })} className="input-field" placeholder="https://…" />
          </div>

          <div>
            <label className="field-label" htmlFor="game-synopsis">Sobre o jogo</label>
            <textarea id="game-synopsis" value={formData.synopsis || ''} onChange={e => set({ synopsis: e.target.value })} className="input-field resize-none" rows="3" placeholder="Sinopse preenchida pela busca, editável" />
          </div>
        </div>
      )}
    </div>
  );
};

export default GameForm;
