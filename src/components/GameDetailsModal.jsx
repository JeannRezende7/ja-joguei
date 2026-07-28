import React from 'react';
import { Calendar, Edit3, Gamepad2, MessageSquare, Star, Tag, Trophy, X } from 'lucide-react';
import { STATUSES } from '../data/constants';

const GameDetailsModal = ({ game, onClose, onEdit }) => {
  const status = STATUSES.find(item => item.value === game.status) || STATUSES[0];
  const date = game.dateFinished
    ? new Date(`${game.dateFinished}T12:00:00`).toLocaleDateString('pt-BR')
    : 'Não informada';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center sm:justify-center sm:p-5" role="dialog" aria-modal="true" aria-label={`Detalhes de ${game.name}`}>
      <button className="absolute inset-0 w-full cursor-default" onClick={onClose} aria-label="Fechar detalhes" />
      <article className="relative w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto bg-[#11141c] sm:rounded-[30px] rounded-t-[30px] border border-white/[0.09] animate-slideUp">
        <div className="relative h-56 sm:h-72 overflow-hidden">
          {game.coverImage ? <>
            <img src={game.coverImage} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-55" />
            <img src={game.coverImage} alt={`Imagem de ${game.name}`} className="relative w-full h-full object-contain" />
          </> : <div className="w-full h-full grid place-items-center bg-[#171b24]"><Gamepad2 className="w-12 h-12 text-slate-700" /></div>}
          <div className="absolute inset-0 bg-gradient-to-t from-[#11141c] via-transparent to-black/30" />
          <button onClick={onClose} className="icon-button absolute top-4 right-4 z-10" aria-label="Fechar"><X className="w-4 h-4" /></button>
        </div>

        <div className="relative -mt-12 p-5 sm:p-8 pt-0">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2 mb-3"><span className={`badge ${status.color}`}>{status.label}</span><span className="badge bg-white/[0.07] text-slate-300">{game.platform}</span>{game.platinado && <span className="badge bg-lime-400 text-black flex items-center gap-1"><Trophy className="w-3 h-3" /> 100%</span>}</div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[-.04em] leading-tight">{game.name}</h2>
            </div>
            <button onClick={() => onEdit(game)} className="btn-primary px-4 py-3 text-xs flex items-center gap-2 shrink-0"><Edit3 className="w-4 h-4" /><span className="hidden sm:inline">Editar jogo</span></button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-7">
            <Info icon={Star} label="Sua nota" value={`${game.rating || 0} / 5`} accent />
            <Info icon={Calendar} label="Finalização" value={date} />
            <Info icon={Tag} label="Gêneros" value={game.tags?.length ? game.tags.slice(0,2).join(', ') : 'Não informado'} className="col-span-2 sm:col-span-1" />
          </div>

          <section className="mt-7 border-t border-white/[0.07] pt-6">
            <h3 className="text-xs font-extrabold uppercase tracking-[.15em] text-slate-500 flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Suas impressões</h3>
            <p className="text-sm text-slate-300 leading-relaxed mt-3 whitespace-pre-wrap">{game.notes?.trim() || 'Você ainda não escreveu nada sobre este jogo.'}</p>
          </section>
        </div>
      </article>
    </div>
  );
};

const Info = ({ icon:Icon, label, value, accent, className='' }) => <div className={`rounded-2xl bg-white/[0.035] border border-white/[0.07] p-4 ${className}`}><Icon className={`w-4 h-4 mb-3 ${accent ? 'text-amber-300 fill-amber-300' : 'text-lime-400'}`} /><div className="text-[9px] font-extrabold uppercase tracking-wider text-slate-600">{label}</div><div className="text-xs font-bold text-slate-200 mt-1 truncate">{value}</div></div>;
export default GameDetailsModal;
