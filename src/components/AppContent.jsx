import React from 'react';
import { Download, LogOut, Plus, Search, Star, Trash2 } from 'lucide-react';
import GameShelf from './GameShelf';
import { PLATFORMS, STATUSES } from '../data/constants';

const SECTION_TITLES = {
  vitrine: ['Minha vitrine', 'toque numa capa para abrir a folha do jogo'],
  playing: ['Jogando', 'os que estão em andamento'],
  completed: ['Terminei', 'os que já fechei'],
  backlog: ['Quero jogar', 'a fila da vitrine'],
  favorites: ['Favoritos', 'os queridinhos da coleção'],
  notes: ['Anotações', 'o que eu escrevi sobre cada jogo'],
  options: ['Opções', 'a vitrine do seu jeito']
};

// Página pautada do livro: dentro dela, a vitrine escura com as capas.
export const ShelfView = ({
  games, filteredGames, loading, onOpen, onAdd, section,
  searchTerm, onSearchChange,
  filterPlatform, onPlatformChange, sortOrder, onSortChange,
  showStamps, showReflection,
  user, onLogout, onExport, onOpenTrash, trashCount = 0,
  prefs, onPrefsChange
}) => {
  const [title, subtitle] = SECTION_TITLES[section] || SECTION_TITLES.vitrine;
  const notedGames = games.filter(game => game.notes?.trim());

  return (
    <main className="book-page">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold leading-tight page-title">{title}</h2>
          <p className="text-sm font-semibold mt-1 page-subtitle">
            {section === 'vitrine' && games.length > 0
              ? `${games.length} ${games.length === 1 ? 'jogo guardado' : 'jogos guardados'} — ${subtitle}`
              : subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {section !== 'options' && (
            <label className="relative flex-1 sm:flex-none sm:w-60">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#8d7d66' }} aria-hidden="true" />
              <input
                value={searchTerm}
                onChange={e => onSearchChange(e.target.value)}
                className="input-field page-input !pl-10 !rounded-full"
                placeholder="Procurar no livro…"
                aria-label="Procurar jogo"
              />
            </label>
          )}
          <button onClick={onAdd} className="btn-primary px-4 sm:px-5 py-2.5 text-sm flex items-center gap-1.5 shrink-0">
            <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Adicionar jogo</span><span className="sm:hidden">Adicionar</span>
          </button>
        </div>
      </div>

      {section !== 'options' && section !== 'notes' && (
        <div className="flex items-center gap-2 mt-4">
          <span className="flex-1" />
          <select value={filterPlatform} onChange={e => onPlatformChange(e.target.value)} className="chip page-chip !py-2" aria-label="Filtrar por plataforma">
            <option value="all">Todas as plataformas</option>
            {PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
          </select>
          <select value={sortOrder} onChange={e => onSortChange(e.target.value)} className="chip page-chip !py-2" aria-label="Ordenar jogos">
            <option value="recent">Mais recentes</option>
            <option value="name">Nome (A–Z)</option>
            <option value="rating">Melhor nota</option>
            <option value="oldest">Mais antigos</option>
          </select>
        </div>
      )}

      <div className="mt-6">
        {section === 'options' ? (
          <OptionsPanel
            user={user} onLogout={onLogout} onExport={onExport}
            onOpenTrash={onOpenTrash} trashCount={trashCount}
            prefs={prefs} onPrefsChange={onPrefsChange}
          />
        ) : section === 'notes' ? (
          notedGames.length === 0 ? (
            <EmptyPage
              title="Nenhuma anotação ainda"
              text="Abra um jogo na vitrine e conte como foi jogar — suas anotações aparecem aqui, na folha pautada."
              onAdd={onAdd}
            />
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
            <div className="cases-grid">
              {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton" style={{ aspectRatio: '3 / 4' }} />)}
            </div>
          </div>
        ) : games.length === 0 ? (
          <EmptyPage
            title="Sua vitrine está vazia"
            text="Adicione o primeiro jogo que você jogou — a capa dele fica em destaque aqui, com espaço para suas anotações."
            onAdd={onAdd}
            actionLabel="Adicionar meu primeiro jogo"
          />
        ) : filteredGames.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="text-xl font-bold page-title">Nada por aqui</h3>
            <p className="text-sm font-semibold mt-1 page-subtitle">Tente outra busca ou outra divisória do livro.</p>
          </div>
        ) : (
          <GameShelf
            games={filteredGames}
            onOpen={onOpen}
            grouped={section === 'vitrine'}
            showStamps={showStamps}
            showReflection={showReflection}
          />
        )}
      </div>
    </main>
  );
};

const EmptyPage = ({ title, text, onAdd, actionLabel = 'Adicionar jogo' }) => (
  <div className="text-center px-6 py-14">
    <div className="mini-spines justify-center mb-4" aria-hidden="true">
      <span style={{ height: 40, background: '#7a3b2e' }} />
      <span style={{ height: 48, background: '#16283f' }} />
      <span style={{ height: 44, background: '#31556e' }} />
      <span style={{ height: 46, background: '#9a6b2f', transform: 'rotate(8deg)', transformOrigin: 'bottom left' }} />
    </div>
    <h3 className="text-2xl font-bold page-title">{title}</h3>
    <p className="text-sm font-semibold mt-2 max-w-sm mx-auto page-subtitle">{text}</p>
    <button onClick={onAdd} className="btn-primary px-6 py-3 text-sm mt-6 inline-flex items-center gap-2">
      <Plus className="w-4 h-4" /> {actionLabel}
    </button>
  </div>
);

const Toggle = ({ label, description, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="option-row"
  >
    <span className="text-left">
      <span className="block font-extrabold text-[15px] page-title">{label}</span>
      <span className="block text-[13px] font-semibold page-subtitle">{description}</span>
    </span>
    <span className={`switch ${checked ? 'switch-on' : ''}`} aria-hidden="true"><span /></span>
  </button>
);

const OptionsPanel = ({ user, onLogout, onExport, onOpenTrash, trashCount, prefs, onPrefsChange }) => (
  <div className="max-w-xl space-y-6">
    <section aria-label="Aparência da vitrine" className="options-card">
      <Toggle
        label="Carimbos nas capas"
        description="Mostra a situação carimbada em cada capa da vitrine."
        checked={prefs.stamps}
        onChange={value => onPrefsChange({ ...prefs, stamps: value })}
      />
      <Toggle
        label="Reflexo no vidro"
        description="O reflexo das capas no piso da vitrine."
        checked={prefs.reflection}
        onChange={value => onPrefsChange({ ...prefs, reflection: value })}
      />
    </section>

    <section aria-label="Sua conta" className="options-card">
      <div className="px-5 py-4" style={{ borderBottom: '1px solid #e2d3ba' }}>
        <div className="font-extrabold page-title">{user?.displayName || 'Minha conta'}</div>
        <div className="text-sm font-semibold page-subtitle">{user?.email}</div>
      </div>
      <button type="button" onClick={onExport} className="option-action">
        <Download className="w-4 h-4" /> Exportar ranking
      </button>
      <button type="button" onClick={onOpenTrash} className="option-action">
        <Trash2 className="w-4 h-4" /> {trashCount > 0 ? `Lixeira (${trashCount})` : 'Lixeira'}
      </button>
      <button type="button" onClick={onLogout} className="option-action">
        <LogOut className="w-4 h-4" /> Sair da conta
      </button>
    </section>

    <p className="text-[13px] font-semibold page-subtitle flex items-center gap-1.5">
      <Star className="w-3.5 h-3.5" /> Recolha o menu lateral na lombada para dar mais espaço à vitrine.
    </p>
  </div>
);
