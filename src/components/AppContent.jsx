import React, { useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Clock, Heart, LayoutGrid, NotebookPen, Plus, Search, Star, Trophy } from 'lucide-react';
import GameGrid, { CoverCard, Stars, STATUS_ICONS } from './GameGrid';
import CoverArt from './CoverArt';
import { STATUSES, PLATFORMS } from '../data/constants';
import { calculateStats, getYearRetrospective, playedHoursLabel } from '../utils/gameUtils';

const TABS = [
  { value: 'diario', label: 'Diário', icon: NotebookPen },
  { value: 'colecao', label: 'Coleção', icon: LayoutGrid },
  { value: 'ano', label: 'Ano', icon: CalendarDays }
];

const gameDate = (game) => game.dateFinished || game.createdAt || null;
const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(String(value).length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
};
const totalHours = (games) => games.reduce((sum, game) => sum + (Number(game.hoursPlayed) || 0) + (Number(game.minutesPlayed) || 0) / 60, 0);

const StatsStrip = ({ games }) => {
  const stats = calculateStats(games);
  const hours = Math.round(totalHours(games));
  const cells = [
    { value: stats.total, label: stats.total === 1 ? 'jogo registrado' : 'jogos registrados' },
    { value: stats.completed, label: 'zerados' },
    { value: `${hours}h`, label: 'horas jogadas' },
    { value: stats.avgRating ? String(stats.avgRating).replace('.', ',') : '—', label: 'nota média' }
  ];
  return (
    <section className="stat-strip" aria-label="Estatísticas do diário">
      {cells.map(cell => (
        <div key={cell.label} className="stat-cell">
          <div className="stat-value">{cell.value}</div>
          <div className="stat-label">{cell.label}</div>
        </div>
      ))}
    </section>
  );
};

const EmptyDiary = ({ onAdd }) => (
  <div className="text-center px-6 py-16 surface">
    <BookOpen className="w-10 h-10 mx-auto mb-4" style={{ color: 'var(--accent)' }} aria-hidden="true" />
    <h3 className="text-2xl font-bold">Seu diário está em branco</h3>
    <p className="text-sm font-semibold mt-2 max-w-sm mx-auto" style={{ color: 'var(--muted)' }}>
      Registre o primeiro jogo: capa, nota, situação e o que ficou na memória.
    </p>
    <button onClick={onAdd} className="btn-primary px-6 py-3 text-sm mt-6 inline-flex items-center gap-2">
      <Plus className="w-4 h-4" /> Registrar meu primeiro jogo
    </button>
  </div>
);

const DiaryTab = ({ games, onOpen, onAdd }) => {
  const playing = games.filter(game => game.status === 'playing');
  const entries = [...games]
    .filter(game => game.notes?.trim())
    .sort((a, b) => new Date(gameDate(b) || 0) - new Date(gameDate(a) || 0))
    .slice(0, 12);
  const recent = [...games]
    .sort((a, b) => new Date(gameDate(b) || b.createdAt || 0) - new Date(gameDate(a) || a.createdAt || 0))
    .slice(0, 6);
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="animate-fadeIn">
      <p className="eyebrow">{today}</p>
      <h2 className="text-3xl sm:text-[40px] font-black leading-tight mt-1">Meu diário de jogos</h2>
      <p className="text-sm font-semibold mt-1 mb-6" style={{ color: 'var(--muted)' }}>
        {games.length === 0 ? 'Nenhum jogo por aqui ainda' : `${games.length} ${games.length === 1 ? 'jogo registrado' : 'jogos registrados'} — toque numa capa para abrir a folha`}
      </p>
      <StatsStrip games={games} />
      {games.length === 0 ? (
        <div className="mt-8"><EmptyDiary onAdd={onAdd} /></div>
      ) : (
        <>
          {playing.length > 0 && (
            <section className="mt-9" aria-label="Jogando agora">
              <div className="flex items-baseline justify-between gap-3 mb-4">
                <h3 className="text-[22px] font-bold">Jogando agora</h3>
                <span className="text-[13px] font-bold" style={{ color: 'var(--muted)' }}>{playing.length} {playing.length === 1 ? 'jogo' : 'jogos'}</span>
              </div>
              <div className="cover-grid">
                {playing.slice(0, 6).map(game => <CoverCard key={game.id} game={game} onOpen={onOpen} />)}
              </div>
            </section>
          )}

          <section className="mt-10" aria-label="Anotações recentes">
            <h3 className="text-[22px] font-bold">Anotações recentes</h3>
            {entries.length === 0 ? (
              <p className="text-sm font-semibold mt-3" style={{ color: 'var(--muted)' }}>
                Nenhuma anotação ainda. Abra um jogo e conte como foi jogar — a folha guarda a data.
              </p>
            ) : (
              <div>
                {entries.map(game => {
                  const status = STATUSES.find(item => item.value === game.status);
                  const playtime = playedHoursLabel(game);
                  return (
                    <button key={game.id} type="button" onClick={() => onOpen(game)} className="diary-entry" aria-label={`Abrir anotação de ${game.name}`}>
                      <span className="diary-entry-cover"><CoverArt game={game} hidePlatform /></span>
                      <span className="min-w-0">
                        <span className="diary-entry-date">{formatDate(gameDate(game)) || 'sem data'}{status ? ` · ${status.label}` : ''}</span>
                        <span className="diary-entry-title block mt-0.5">{game.name}</span>
                        <span className="flex items-center gap-3 mt-1">
                          <Stars rating={game.rating} size={12} />
                          {playtime && <span className="text-xs font-bold inline-flex items-center gap-1" style={{ color: 'var(--muted)' }}><Clock className="w-3.5 h-3.5" /> {playtime}</span>}
                        </span>
                        <span className="diary-entry-note">{game.notes}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {recent.length > 0 && (
            <section className="mt-10" aria-label="Registros recentes">
              <h3 className="text-[22px] font-bold mb-4">Registros recentes</h3>
              <div className="cover-grid">
                {recent.map(game => <CoverCard key={game.id} game={game} onOpen={onOpen} />)}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

const CollectionTab = ({
  games, filteredGames, loading, onOpen, onAdd,
  searchTerm, onSearchChange, filterStatus, onStatusChange,
  filterPlatform, onPlatformChange, sortOrder, onSortChange,
  onlyFavorites, onToggleFavorites
}) => (
  <div className="animate-fadeIn">
    <div className="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <p className="eyebrow">Coleção</p>
        <h2 className="text-3xl sm:text-[40px] font-black leading-tight mt-1">Todos os jogos</h2>
        <p className="text-sm font-semibold mt-1" style={{ color: 'var(--muted)' }}>
          {filteredGames.length} de {games.length} {games.length === 1 ? 'jogo' : 'jogos'}
        </p>
      </div>
      <label className="relative w-full sm:w-72 min-w-0">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} aria-hidden="true" />
        <input
          value={searchTerm}
          onChange={e => onSearchChange(e.target.value)}
          className="input-field !pl-10 !rounded-full"
          placeholder="Procurar no diário…"
          aria-label="Procurar jogo no diário"
        />
      </label>
    </div>

    <div className="flex items-center gap-2 mt-5 overflow-x-auto pb-1 scrollbar-thin" role="group" aria-label="Filtrar por situação">
      <button onClick={() => onStatusChange('all')} className={`chip ${filterStatus === 'all' ? 'chip-active' : ''}`} aria-pressed={filterStatus === 'all'}>Todos</button>
      {STATUSES.map(status => {
        const Icon = STATUS_ICONS[status.value];
        const active = filterStatus === status.value;
        return (
          <button
            key={status.value}
            onClick={() => onStatusChange(active ? 'all' : status.value)}
            className={`chip flex items-center gap-1.5 ${active ? 'chip-active' : ''}`}
            aria-pressed={active}
          >
            {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />} {status.label}
          </button>
        );
      })}
      <button onClick={onToggleFavorites} className={`chip flex items-center gap-1.5 ${onlyFavorites ? 'chip-active' : ''}`} aria-pressed={onlyFavorites}>
        <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-current' : ''}`} aria-hidden="true" /> Favoritos
      </button>
    </div>
    <div className="grid grid-cols-1 min-[460px]:grid-cols-2 gap-2.5 mt-3 min-w-0">
      <label className="min-w-0">
        <span className="field-label !text-xs">Plataforma</span>
        <select value={filterPlatform} onChange={e => onPlatformChange(e.target.value)} className="input-field !rounded-full !py-2.5" aria-label="Filtrar por plataforma">
          <option value="all">Todas as plataformas</option>
          {PLATFORMS.map(platform => <option key={platform} value={platform}>{platform}</option>)}
        </select>
      </label>
      <label className="min-w-0">
        <span className="field-label !text-xs">Ordenar por</span>
        <select value={sortOrder} onChange={e => onSortChange(e.target.value)} className="input-field !rounded-full !py-2.5" aria-label="Ordenar jogos">
          <option value="recent">Mais recentes</option>
          <option value="name">Nome (A–Z)</option>
          <option value="rating">Melhor nota</option>
          <option value="oldest">Mais antigos</option>
        </select>
      </label>
    </div>

    <div className="mt-7">
      {loading ? (
        <div className="cover-grid" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, index) => <div key={index} className="skeleton aspect-[3/4]" />)}
        </div>
      ) : games.length === 0 ? (
        <EmptyDiary onAdd={onAdd} />
      ) : filteredGames.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="text-xl font-bold">Nada por aqui com esse filtro</h3>
          <p className="text-sm font-semibold mt-1" style={{ color: 'var(--muted)' }}>Tente outra busca ou limpe os filtros.</p>
        </div>
      ) : (
        <GameGrid games={filteredGames} onOpen={onOpen} />
      )}
    </div>
  </div>
);

const YearTab = ({ games, onOpen }) => {
  const years = useMemo(() => {
    const values = games
      .map(game => {
        const value = gameDate(game);
        return value ? new Date(String(value).length === 10 ? `${value}T12:00:00` : value).getFullYear() : null;
      })
      .filter(Boolean);
    return [...new Set(values)].sort((a, b) => b - a);
  }, [games]);
  const [selectedYear, setSelectedYear] = useState(null);
  const year = selectedYear && years.includes(selectedYear) ? selectedYear : (years[0] || new Date().getFullYear());
  const finished = games
    .filter(game => game.dateFinished && new Date(`${game.dateFinished}T12:00:00`).getFullYear() === year)
    .sort((a, b) => new Date(a.dateFinished) - new Date(b.dateFinished));
  const retro = getYearRetrospective(games, year);
  const hours = Math.round(totalHours(finished));
  const byMonth = finished.reduce((acc, game) => {
    const month = new Date(`${game.dateFinished}T12:00:00`).toLocaleDateString('pt-BR', { month: 'long' });
    acc[month] = [...(acc[month] || []), game];
    return acc;
  }, {});

  return (
    <div className="animate-fadeIn">
      <p className="eyebrow">Retrospectiva</p>
      <div className="flex items-end justify-between gap-4 flex-wrap mt-1">
        <h2 className="text-3xl sm:text-[40px] font-black leading-tight">Meu ano em jogos</h2>
        {years.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin" role="group" aria-label="Escolher ano">
            {years.map(value => (
              <button key={value} onClick={() => setSelectedYear(value)} className={`chip ${year === value ? 'chip-active' : ''}`} aria-pressed={year === value}>{value}</button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <StatsStrip games={finished} />
      </div>
      <p className="text-sm font-semibold mt-4 flex flex-wrap gap-x-5 gap-y-1" style={{ color: 'var(--muted)' }}>
        <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" /> {hours}h nos zerados de {year}</span>
        {retro.topPlatform && <span>Plataforma do ano: <b style={{ color: 'var(--ink)' }}>{retro.topPlatform}</b></span>}
        {retro.topGenre && <span>Gênero do ano: <b style={{ color: 'var(--ink)' }}>{retro.topGenre}</b></span>}
        {retro.platinadosCount > 0 && <span className="inline-flex items-center gap-1.5"><Trophy className="w-4 h-4" /> {retro.platinadosCount} platinado{retro.platinadosCount > 1 ? 's' : ''}</span>}
      </p>

      {retro.bestRated && (
        <section className="surface mt-7 p-5 flex gap-5 items-center" aria-label="Melhor jogo do ano">
          <div className="w-20 shrink-0 aspect-[3/4] rounded-lg overflow-hidden relative" style={{ border: '1px solid var(--line)' }}>
            <CoverArt game={retro.bestRated} hidePlatform />
          </div>
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-1.5"><Star className="w-3.5 h-3.5 fill-current" /> Melhor do ano</p>
            <button type="button" onClick={() => onOpen(retro.bestRated)} className="font-display text-2xl font-bold text-left leading-tight mt-1 hover:underline">
              {retro.bestRated.name}
            </button>
            <div className="mt-1.5"><Stars rating={retro.bestRated.rating} size={15} /></div>
            {retro.bestRated.notes?.trim() && <p className="text-sm font-semibold mt-2 line-clamp-2" style={{ color: 'var(--muted)' }}>{retro.bestRated.notes}</p>}
          </div>
        </section>
      )}

      {finished.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="text-xl font-bold">Nenhum jogo zerado em {year}</h3>
          <p className="text-sm font-semibold mt-1" style={{ color: 'var(--muted)' }}>Quando terminar um jogo e registrar a data, ele aparece aqui.</p>
        </div>
      ) : (
        Object.entries(byMonth).map(([month, monthGames]) => (
          <section key={month} className="mt-9" aria-label={`Zerados em ${month}`}>
            <h3 className="text-[22px] font-bold capitalize">{month}</h3>
            <div>
              {monthGames.map(game => (
                <button key={game.id} type="button" onClick={() => onOpen(game)} className="diary-entry" aria-label={`Abrir ${game.name}`}>
                  <span className="diary-entry-cover"><CoverArt game={game} hidePlatform /></span>
                  <span className="min-w-0">
                    <span className="diary-entry-date">{formatDate(game.dateFinished)} · {game.platform}</span>
                    <span className="diary-entry-title block mt-0.5">{game.name}</span>
                    <span className="mt-1 block"><Stars rating={game.rating} size={12} /></span>
                    {game.notes?.trim() && <span className="diary-entry-note">{game.notes}</span>}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

// Diário de Jogos: três abas — Diário, Coleção e Ano. Sem livro, sem
// menu lateral, sem vitrine antiga.
export const DiaryView = (props) => {
  const [tab, setTab] = useState('diario');
  return (
    <main className="app-container pt-6 sm:pt-9 pb-16">
      <div className="diary-tabs max-w-xl mx-auto mb-8" role="tablist" aria-label="Áreas do Diário de Jogos">
        {TABS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className="diary-tab"
          >
            <Icon className="w-4 h-4" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
      {tab === 'diario' && <DiaryTab games={props.games} onOpen={props.onOpen} onAdd={props.onAdd} />}
      {tab === 'colecao' && <CollectionTab {...props} />}
      {tab === 'ano' && <YearTab games={props.games} onOpen={props.onOpen} />}
    </main>
  );
};

export default DiaryView;
