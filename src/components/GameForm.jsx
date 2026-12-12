import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, Images, Loader2, Star, X } from 'lucide-react';
import { PLATFORMS, STATUSES, TAG_OPTIONS } from '../data/constants';
import { dedupeCoverOptions, fetchCoverOptions } from '../services/gameSearchApi';
import CoverArt from './CoverArt';

// Só o essencial na frente; o resto fica recolhido em "mais detalhes".
// Sem campo de tempo/horas: registrar é nome, capa, situação, nota e anotação.
const GameForm = ({ formData, onChange, onToggleTag }) => {
  const [more, setMore] = useState(false);
  const [coverOptions, setCoverOptions] = useState(() => dedupeCoverOptions(formData.coverOptions || []));
  const [loadingCovers, setLoadingCovers] = useState(false);
  const [coverMessage, setCoverMessage] = useState('');
  const set = patch => onChange({ ...formData, ...patch });

  useEffect(() => {
    if (formData.coverOptions?.length) {
      setCoverOptions(prev => dedupeCoverOptions([...formData.coverOptions, ...prev]));
    }
  }, [formData.coverOptions]);

  const searchCovers = async () => {
    if (!formData.name?.trim()) {
      setCoverMessage('Escreva o nome do jogo para buscar capas.');
      return;
    }
    setLoadingCovers(true);
    setCoverMessage('');
    try {
      const options = await fetchCoverOptions(formData.name, formData.coverImage);
      setCoverOptions(prev => dedupeCoverOptions([...options, ...prev]));
      setCoverMessage(options.length > 1
        ? `${options.length} opções encontradas. Toque numa capa para usar.`
        : 'Não achei outras capas. A capa atual e o endereço manual continuam valendo.');
    } catch {
      setCoverMessage('Não consegui buscar capas agora. Tente de novo em instantes.');
    } finally {
      setLoadingCovers(false);
    }
  };

  const visibleOptions = dedupeCoverOptions([
    ...(formData.coverImage ? [{ url: formData.coverImage, source: 'Atual', label: 'Capa atual' }] : []),
    ...coverOptions
  ]);

  return (
    <div className="space-y-5 min-w-0">
      <div className="flex flex-col min-[460px]:flex-row gap-4 min-w-0">
        <div className="shrink-0 w-32 min-[460px]:w-28 mx-auto min-[460px]:mx-0">
          <div className="aspect-[3/4] rounded-[6px] overflow-hidden -rotate-1" style={{ border: '1px solid var(--line)', boxShadow: 'var(--shadow)' }}>
            <CoverArt game={{ name: formData.name || 'Novo jogo', platform: formData.platform, coverImage: formData.coverImage }} />
          </div>
          {formData.coverImage && (
            <button type="button" onClick={() => set({ coverImage: '' })} className="text-xs font-extrabold mt-2 inline-flex items-center gap-1" style={{ color: 'var(--muted)' }}>
              <X className="w-3 h-3" /> tirar capa
            </button>
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-4 w-full">
          <div className="min-w-0">
            <label className="field-label" htmlFor="game-name">Nome do jogo</label>
            <input id="game-name" value={formData.name} onChange={e => set({ name: e.target.value })} className="input-field" placeholder="Nome do jogo" autoComplete="off" />
          </div>
          <div className="min-w-0">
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

      <section className="min-w-0" aria-label="Opções de capa">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="field-label !mb-0">Capa do jogo</span>
          <button
            type="button"
            onClick={searchCovers}
            disabled={loadingCovers}
            className="btn-secondary px-4 py-2 text-[13px] inline-flex items-center gap-2 disabled:opacity-50"
          >
            {loadingCovers ? <Loader2 className="w-4 h-4 animate-spin" /> : <Images className="w-4 h-4" />}
            {loadingCovers ? 'Buscando capas…' : 'Buscar outras capas'}
          </button>
        </div>
        <p className="text-[13px] font-semibold mt-1.5" style={{ color: 'var(--muted)' }}>
          Escolha a capa mais bonita. Trocar a capa não apaga nota, situação nem anotação.
        </p>
        {visibleOptions.length > 0 ? (
          <div className="grid grid-cols-4 min-[460px]:grid-cols-5 sm:grid-cols-6 gap-2.5 mt-3" role="group" aria-label="Escolher capa">
            {visibleOptions.map(option => {
              const selected = formData.coverImage === option.url;
              return (
                <button
                  key={option.url}
                  type="button"
                  onClick={() => set({ coverImage: option.url })}
                  className="min-w-0 text-left group"
                  aria-pressed={selected}
                  aria-label={`Usar capa ${option.label} de ${option.source}`}
                  title={`${option.label} · ${option.source}`}
                >
                  <span
                    className="relative block aspect-[3/4] rounded-md overflow-hidden"
                    style={{
                      border: selected ? '3px solid var(--accent)' : '1px solid var(--line)',
                      background: 'var(--surface-2)',
                      boxShadow: selected ? 'var(--shadow)' : 'none'
                    }}
                  >
                    <img
                      src={option.url}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={e => { e.currentTarget.style.display = 'none'; }}
                    />
                    {selected && (
                      <span className="absolute top-1 right-1 w-6 h-6 grid place-items-center rounded-full" style={{ background: 'var(--accent)', color: 'var(--accent-ink)' }}>
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                  </span>
                  <span className="block text-[10.5px] font-extrabold leading-tight mt-1 truncate" style={{ color: selected ? 'var(--accent)' : 'var(--muted)' }}>
                    {option.source}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm font-semibold mt-3" style={{ color: 'var(--muted)' }}>
            Sem capa por enquanto. Busque pelo nome acima ou toque em “Buscar outras capas”.
          </p>
        )}
        {coverMessage && <p className="text-[13px] font-bold mt-2.5" style={{ color: 'var(--muted)' }}>{coverMessage}</p>}
      </section>

      <div className="grid grid-cols-1 min-[460px]:grid-cols-2 gap-4 min-w-0">
        <div className="min-w-0">
          <label className="field-label" htmlFor="game-platform">Onde joguei</label>
          <select id="game-platform" value={formData.platform} onChange={e => set({ platform: e.target.value })} className="input-field">
            {PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
          </select>
        </div>
        <div className="min-w-0">
          <span className="field-label">Minha nota</span>
          <div className="flex flex-wrap gap-1 pt-1" role="group" aria-label="Minha nota">
            {[1, 2, 3, 4, 5].map(rating => (
              <button key={rating} type="button" onClick={() => set({ rating })} className="transition active:scale-90 p-0.5" aria-label={`Nota ${rating} de 5`} aria-pressed={formData.rating === rating}>
                <Star className={`w-7 h-7 ${rating <= formData.rating ? 'star-on' : 'star-off'}`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <label className="field-label" htmlFor="game-notes">Minhas anotações</label>
        <textarea
          id="game-notes"
          value={formData.notes || ''}
          onChange={e => set({ notes: e.target.value })}
          className="input-field handwritten !text-[22px] resize-none"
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
        <div className="space-y-4 pt-1 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <div className="min-w-0">
              <label className="field-label" htmlFor="game-finished">Quando terminei</label>
              <input id="game-finished" type="date" value={formData.dateFinished || ''} onChange={e => set({ dateFinished: e.target.value })} className="input-field" />
            </div>
            <label className="flex items-center gap-3 cursor-pointer font-bold text-sm min-w-0 pt-1 sm:pt-7">
              <input type="checkbox" checked={!!formData.platinado} onChange={e => set({ platinado: e.target.checked })} className="w-5 h-5 shrink-0" style={{ accentColor: 'var(--accent)' }} />
              <span>Platinei / fiz 100%</span>
            </label>
          </div>

          <div className="min-w-0">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <div className="min-w-0">
              <label className="field-label" htmlFor="game-year">Ano de lançamento</label>
              <input id="game-year" type="number" min="1950" max="2100" value={formData.releaseYear || ''} onChange={e => set({ releaseYear: e.target.value ? Number(e.target.value) : '' })} className="input-field" placeholder="Ex.: 2017" />
            </div>
            <div className="min-w-0">
              <label className="field-label" htmlFor="game-dev">Desenvolvedora</label>
              <input id="game-dev" value={formData.developer || ''} onChange={e => set({ developer: e.target.value })} className="input-field" placeholder="Ex.: Nintendo" />
            </div>
          </div>

          <div className="min-w-0">
            <label className="field-label" htmlFor="game-cover">Endereço da capa <span className="font-semibold" style={{ color: 'var(--muted)' }}>(opcional)</span></label>
            <input id="game-cover" type="url" value={formData.coverImage || ''} onChange={e => set({ coverImage: e.target.value })} className="input-field" placeholder="https://…" />
          </div>

          <div className="min-w-0">
            <label className="field-label" htmlFor="game-synopsis">Sobre o jogo</label>
            <textarea id="game-synopsis" value={formData.synopsis || ''} onChange={e => set({ synopsis: e.target.value })} className="input-field resize-none" rows="3" placeholder="Sinopse preenchida pela busca, editável" />
          </div>
        </div>
      )}
    </div>
  );
};

export default GameForm;
