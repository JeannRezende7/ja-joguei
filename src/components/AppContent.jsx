import React from 'react';
import { ArrowRight, Clock3, Gamepad2, Library, Plus, Trophy } from 'lucide-react';
import StatsCards from './StatsCards';
import FilterBar from './FilterBar';
import GameCard from './GameCard';

const SectionHeading = ({ kicker, title, action }) => (
  <div className="flex items-end justify-between gap-4 mb-5">
    <div>
      <p className="eyebrow mb-1.5">{kicker}</p>
      <h2 className="retro-section-title text-white">{title}</h2>
    </div>
    {action}
  </div>
);

const PlayingFeature = ({ game, onOpen }) => (
  <button onClick={() => onOpen(game)} className="retro-frame group relative w-full min-h-[250px] sm:min-h-[310px] overflow-hidden border border-white/[0.09] text-left">
    {game.coverImage ? <img src={game.coverImage} alt="" decoding="async" className="absolute inset-0 w-full h-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="absolute inset-0 bg-[#171b24]" />}
    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />
    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
    <div className="relative p-6 sm:p-9 max-w-lg flex flex-col justify-end min-h-[250px] sm:min-h-[310px]">
      <span className="retro-label w-fit text-[9px] font-extrabold uppercase tracking-[.08em] bg-lime-400 text-black px-3 py-2 rounded-sm mb-4 border-2 border-lime-200 shadow-[3px_3px_0_#314604]">Jogando agora</span>
      <h3 className="retro-heading text-lg sm:text-2xl font-extrabold tracking-normal">{game.name}</h3>
      <div className="retro-text flex items-center gap-2 text-xl text-[#8db5d1] mt-3">
        <span>{game.platform}</span><span className="text-slate-600">•</span><span>{game.rating}/5</span>
      </div>
      <span className="retro-label flex items-center gap-2 text-[10px] font-bold text-lime-300 mt-5">Ver detalhes <ArrowRight className="w-4 h-4 transition group-hover:translate-x-1" /></span>
    </div>
  </button>
);

export const HomeView = ({ user, games, stats, onAdd, onLibrary, onOpen }) => {
  const playing = games.filter(game => game.status === 'playing');
  const recent = games.slice(0, 4);
  const firstName = user.displayName?.split(' ')[0] || 'jogador';
  return (
    <main className="retro-page app-container py-7 sm:py-10 pb-28 md:pb-14 space-y-12">
      <section className="retro-panel p-5 sm:p-9">
        <p className="retro-text text-[#8db5d1] text-xl sm:text-2xl font-semibold mb-2">Olá, {firstName}</p>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h1 className="retro-display font-extrabold max-w-3xl">Qual história vamos continuar hoje?</h1>
          <button onClick={onAdd} className="retro-pixel-button btn-primary px-5 py-4 text-[10px] flex items-center justify-center gap-2 shrink-0"><Plus className="w-4 h-4" /> Adicionar jogo</button>
        </div>
      </section>

      {playing[0] ? <PlayingFeature game={playing[0]} onOpen={onOpen} /> : (
        <section className="relative overflow-hidden rounded-[28px] border border-dashed border-white/[0.12] bg-white/[0.025] p-8 sm:p-12 text-center">
          <Gamepad2 className="w-9 h-9 text-lime-400 mx-auto mb-4" />
          <h2 className="text-xl font-extrabold">Nenhum jogo em andamento</h2>
          <p className="text-sm text-slate-500 mt-2">Adicione um jogo ou altere o status de um item da sua biblioteca.</p>
          <button onClick={onAdd} className="btn-primary px-5 py-3 text-sm mt-5">Adicionar primeiro jogo</button>
        </section>
      )}

      <section>
        <SectionHeading kicker="Resumo rápido" title="Seu momento" />
        <StatsCards stats={stats} games={games} compact />
      </section>

      {recent.length > 0 && <section>
        <SectionHeading kicker="Últimos registros" title="Adicionados recentemente" action={<button onClick={onLibrary} className="text-xs font-bold text-lime-400 flex items-center gap-1.5">Ver todos <ArrowRight className="w-3.5 h-3.5" /></button>} />
        <div className="grid md:grid-cols-2 gap-4">{recent.map(game => <GameCard key={game.id} game={game} onEdit={onOpen} minimal />)}</div>
      </section>}
    </main>
  );
};

export const LibraryView = ({ games, filteredGames, loading, filters, onOpen, onDelete, onAdd }) => (
  <main className="retro-page app-container py-7 sm:py-10 pb-28 md:pb-14">
    <section className="flex items-start sm:items-end justify-between gap-4 mb-7">
      <div>
        <p className="eyebrow mb-1.5">Sua coleção</p>
        <h1 className="retro-page-title font-extrabold">Biblioteca</h1>
        <p className="text-slate-500 text-sm mt-2">{games.length} {games.length === 1 ? 'jogo registrado' : 'jogos registrados'}</p>
      </div>
      <button onClick={onAdd} className="hidden sm:flex btn-primary px-5 py-3 text-sm items-center gap-2"><Plus className="w-4 h-4" /> Adicionar</button>
    </section>
    <FilterBar {...filters} />
    {loading ? <Empty icon={Clock3} title="Carregando sua biblioteca..." /> :
      filteredGames.length === 0 ? <Empty icon={Library} title={games.length ? 'Nenhum resultado encontrado' : 'Sua biblioteca está vazia'} subtitle={games.length ? 'Tente remover alguns filtros.' : 'Adicione seu primeiro jogo para começar.'} /> :
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">{filteredGames.map(game => <GameCard key={game.id} game={game} onEdit={onOpen} onDelete={onDelete} />)}</div>}
  </main>
);

const Empty = ({ icon:Icon, title, subtitle }) => <div className="py-20 text-center border border-dashed border-white/[0.1] rounded-[28px]"><Icon className="w-8 h-8 text-slate-700 mx-auto mb-3" /><h3 className="font-bold text-slate-300">{title}</h3>{subtitle && <p className="text-sm text-slate-600 mt-1">{subtitle}</p>}</div>;

export const StatsView = ({ stats, games, onExport }) => {
  const platinum = games.filter(game => game.platinado);
  return <main className="retro-page app-container py-7 sm:py-10 pb-28 md:pb-14 space-y-12">
    <section className="flex items-end justify-between gap-4"><div className="min-w-0"><p className="eyebrow mb-2">Sua jornada</p><h1 className="retro-page-title font-extrabold">Estatísticas</h1><p className="retro-text text-[#8db5d1] text-lg sm:text-xl mt-2">Um retrato da sua vida em jogos.</p></div><button onClick={onExport} className="btn-secondary shrink-0 px-3 sm:px-4 py-3 text-[10px] sm:text-xs leading-tight">Exportar<br className="sm:hidden" /> ranking</button></section>
    <StatsCards stats={stats} games={games} />
    <section>
      <SectionHeading kicker="Conquistas" title="Hall dos platinados" />
      {platinum.length ? <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-thin">{platinum.map((game,index) => <button key={game.id} className="relative shrink-0 w-36 sm:w-44 text-left group"><div className="relative aspect-[3/4] rounded-[24px] overflow-hidden border border-white/10 bg-[#171b24] isolate">{game.coverImage ? <><img src={game.coverImage} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-50" /><img src={game.coverImage} alt={`Capa de ${game.name}`} loading="lazy" decoding="async" className="relative w-full h-full object-contain group-hover:scale-[1.025] transition duration-500" /></> : <div className="w-full h-full bg-[#171b24]" />}</div><span className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full bg-lime-400 text-black grid place-items-center font-extrabold text-xs">{index + 1}</span><div className="font-bold text-sm mt-2.5 truncate">{game.name}</div><div className="flex items-center gap-1 text-[10px] text-lime-400 font-bold mt-1"><Trophy className="w-3 h-3" /> 100% completo</div></button>)}</div> : <Empty icon={Trophy} title="Nenhum platinado ainda" subtitle="Seus jogos 100% completos aparecerão aqui." />}
    </section>
  </main>;
};
