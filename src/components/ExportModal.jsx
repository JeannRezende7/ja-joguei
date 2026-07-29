import React, { useRef, useState } from 'react';
import { CalendarDays, Check, Download, Gamepad2, History, Loader2, Medal, Star, Trophy, X } from 'lucide-react';
import { toPng } from 'html-to-image';
import { getAvailableYears, getGamesByStatus, getPlatinadosGames, getRecentGames, getTopGamesByRating, getTopGamesByYear, generateRankingHTML } from '../utils/exportUtils';
import { useModalA11y } from '../hooks/useModalA11y';

const TYPES = [
  { value:'rating', label:'Melhores', icon:Star },
  { value:'platinados', label:'Platinados', icon:Trophy },
  { value:'recent', label:'Recentes', icon:History },
  { value:'year', label:'Por ano', icon:CalendarDays },
  { value:'status', label:'Por status', icon:Gamepad2 }
];

const ExportModal = ({ games, onClose }) => {
  const [type, setType] = useState('rating');
  const [year, setYear] = useState('');
  const [status, setStatus] = useState('playing');
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const previewRef = useRef(null);
  const containerRef = useModalA11y(onClose);
  const years = getAvailableYears(games);

  const selected = type === 'rating' ? getTopGamesByRating(games,10)
    : type === 'platinados' ? getPlatinadosGames(games,10)
    : type === 'recent' ? getRecentGames(games,10)
    : type === 'year' ? (year ? getTopGamesByYear(games,year,10) : [])
    : getGamesByStatus(games,status,10);

  const title = type === 'rating' ? 'Meus jogos favoritos'
    : type === 'platinados' ? 'Hall dos platinados'
    : type === 'recent' ? 'Jogos recentes'
    : type === 'year' ? `Meu ano em jogos · ${year}`
    : status === 'playing' ? 'Jogando agora'
    : status === 'completed' ? 'Jogos finalizados'
    : status === 'backlog' ? 'Meu backlog' : 'Jogos abandonados';

  const exportImage = async () => {
    if (!previewRef.current || !selected.length) return;
    setExporting(true); setFeedback('');
    try {
      await Promise.all(Array.from(previewRef.current.querySelectorAll('img')).map(image => image.complete ? Promise.resolve() : new Promise(resolve => { image.onload=resolve; image.onerror=resolve; })));
      const data = await toPng(previewRef.current, { pixelRatio:2, cacheBust:true, backgroundColor:'#080a0f', width:800, height:previewRef.current.scrollHeight });
      const link=document.createElement('a'); link.download=`ja-joguei-${type}${year ? `-${year}` : ''}.png`; link.href=data; link.click();
      setFeedback('Ranking baixado com sucesso.');
    } catch (error) {
      console.error(error);
      setFeedback('Não foi possível gerar a imagem. Verifique as capas e tente novamente.');
    } finally { setExporting(false); }
  };

  return <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex sm:items-center sm:justify-center sm:p-5" role="dialog" aria-modal="true" aria-label="Criar ranking">
    <div ref={containerRef} tabIndex={-1} className="w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-5xl bg-[#0e1118] sm:rounded-[30px] border border-white/[0.09] overflow-y-auto">
      <header className="sticky top-0 z-20 bg-[#0e1118]/90 backdrop-blur-xl border-b border-white/[0.07] px-5 sm:px-7 h-16 flex items-center justify-between">
        <div><h2 className="font-extrabold">Criar ranking</h2><p className="hidden sm:block text-[10px] text-slate-500 mt-0.5">Transforme sua coleção em uma imagem para compartilhar</p></div>
        <button onClick={onClose} disabled={exporting} className="icon-button"><X className="w-4 h-4" /></button>
      </header>

      <div className="grid lg:grid-cols-[310px_1fr]">
        <aside className="p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-white/[0.07]">
          <p className="eyebrow mb-3">1 · Escolha a lista</p>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {TYPES.map(({ value,label,icon:Icon }) => <button key={value} onClick={() => setType(value)} className={`p-3 rounded-2xl border flex items-center gap-3 text-left transition ${type === value ? 'border-lime-400/30 bg-lime-400/[0.08] text-white' : 'border-white/[0.07] bg-white/[0.025] text-slate-500 hover:text-slate-300'}`}><Icon className={`w-4 h-4 ${type === value ? 'text-lime-400' : ''}`} /><span className="text-xs font-bold">{label}</span>{type === value && <Check className="w-3.5 h-3.5 text-lime-400 ml-auto" />}</button>)}
          </div>

          {type === 'year' && <select value={year} onChange={e => setYear(e.target.value)} className="input-field mt-4"><option value="">Selecione o ano</option>{years.map(item => <option key={item}>{item}</option>)}</select>}
          {type === 'status' && <select value={status} onChange={e => setStatus(e.target.value)} className="input-field mt-4"><option value="playing">Jogando agora</option><option value="completed">Finalizados</option><option value="backlog">Backlog</option><option value="dropped">Abandonados</option></select>}

          <div className="hidden lg:block mt-7 pt-6 border-t border-white/[0.07]">
            <p className="eyebrow mb-3">2 · Exporte</p>
            <button onClick={exportImage} disabled={exporting || !selected.length} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-sm">{exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}{exporting ? 'Criando imagem...' : 'Baixar PNG'}</button>
            <p className="text-[10px] text-slate-600 text-center mt-3">Imagem em alta resolução, pronta para compartilhar.</p>
          </div>
        </aside>

        <main className="p-5 sm:p-7 min-w-0">
          <div className="flex items-end justify-between gap-4 mb-5"><div><p className="eyebrow mb-1">Prévia da lista</p><h3 className="text-xl sm:text-2xl font-extrabold">{title}</h3></div><span className="text-xs font-bold text-slate-500">{selected.length}/10 jogos</span></div>
          {selected.length ? <div className="space-y-2">
            {selected.map((game,index) => <div key={game.id} className="flex items-center gap-3 p-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.025]"><span className={`w-8 text-center text-sm font-extrabold ${index < 3 ? 'text-lime-400' : 'text-slate-600'}`}>{String(index+1).padStart(2,'0')}</span><div className="w-12 h-12 rounded-xl overflow-hidden bg-white/5 shrink-0">{game.coverImage ? <img src={game.coverImage} alt="" className="w-full h-full object-cover" /> : <Medal className="w-5 h-5 m-3.5 text-slate-700" />}</div><div className="min-w-0 flex-1"><div className="font-bold text-sm truncate">{game.name}</div><div className="text-[10px] text-slate-600 mt-0.5">{game.platform}</div></div><div className="flex items-center gap-1 text-xs font-bold text-amber-300"><Star className="w-3 h-3 fill-current" />{game.rating}</div></div>)}
          </div> : <div className="min-h-64 grid place-items-center border border-dashed border-white/[0.1] rounded-[24px] text-center p-6"><div><Medal className="w-8 h-8 text-slate-700 mx-auto mb-3" /><p className="font-bold text-slate-400">Nada para exportar</p><p className="text-xs text-slate-600 mt-1">{type === 'year' && !year ? 'Selecione um ano para montar a lista.' : 'Essa categoria ainda não possui jogos.'}</p></div></div>}
          {feedback && <div className={`mt-4 p-3 rounded-xl text-xs font-bold ${feedback.includes('sucesso') ? 'bg-emerald-400/10 text-emerald-300' : 'bg-red-400/10 text-red-300'}`}>{feedback}</div>}
        </main>
      </div>

      <div className="lg:hidden sticky bottom-0 p-4 bg-[#0e1118]/95 backdrop-blur border-t border-white/[0.07] pb-[calc(16px+env(safe-area-inset-bottom))]"><button onClick={exportImage} disabled={exporting || !selected.length} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-sm">{exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}{exporting ? 'Criando imagem...' : 'Baixar ranking em PNG'}</button></div>

      <div className="fixed -left-[9999px] top-0 w-[800px]"><div ref={previewRef} dangerouslySetInnerHTML={{ __html:generateRankingHTML(selected,title) }} /></div>
    </div>
  </div>;
};
export default ExportModal;
