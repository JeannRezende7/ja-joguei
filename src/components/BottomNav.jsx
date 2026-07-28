import React, { useState } from 'react';
import { BarChart3, Home, Library, LogOut, Plus, User, X } from 'lucide-react';

const BottomNav = ({ user, activeView, onNavigate, onAdd, onLogout }) => {
  const [profile, setProfile] = useState(false);
  const item = (value, label, Icon) => (
    <button onClick={() => onNavigate(value)} className={`flex-1 flex flex-col items-center justify-center gap-1 transition ${activeView === value ? 'text-lime-400' : 'text-slate-600 active:text-slate-300'}`}>
      <Icon className="w-5 h-5" /><span className="retro-text text-sm font-bold">{label}</span>
    </button>
  );
  return <>
    <nav className="retro-nav md:hidden fixed bottom-0 inset-x-0 z-30 backdrop-blur-xl border-t-2 pb-safe">
      <div className="h-[70px] flex items-stretch max-w-lg mx-auto px-1">
        {item('home','Início',Home)}
        {item('library','Biblioteca',Library)}
        <div className="flex-1 grid place-items-center"><button onClick={onAdd} className="w-14 h-14 -mt-6 rounded-sm border-2 border-lime-200 bg-lime-400 text-black grid place-items-center shadow-[4px_4px_0_#314604] active:scale-95 transition" aria-label="Adicionar jogo"><Plus className="w-7 h-7" /></button></div>
        {item('stats','Dados',BarChart3)}
        <button onClick={() => setProfile(true)} className="flex-1 flex flex-col items-center justify-center gap-1 text-slate-600 active:text-slate-300"><User className="w-5 h-5" /><span className="retro-text text-sm font-bold">Perfil</span></button>
      </div>
    </nav>
    {profile && <div className="md:hidden fixed inset-0 z-50 flex items-end">
      <button aria-label="Fechar perfil" className="absolute inset-0 bg-black/70 w-full" onClick={() => setProfile(false)} />
      <div className="relative surface-raised w-full rounded-b-none p-5 pb-[calc(24px+env(safe-area-inset-bottom))] animate-slideUp">
        <div className="flex justify-between items-center mb-5"><h3 className="font-bold">Seu perfil</h3><button className="icon-button" onClick={() => setProfile(false)}><X className="w-4 h-4" /></button></div>
        <div className="flex items-center gap-3 mb-5"><div className="w-11 h-11 rounded-xl bg-lime-400 text-black grid place-items-center font-extrabold">{user.displayName?.[0]?.toUpperCase() || '?'}</div><div className="min-w-0"><div className="font-bold truncate">{user.displayName}</div><div className="text-xs text-slate-500 truncate">{user.email}</div></div></div>
        <button onClick={() => { setProfile(false); onLogout(); }} className="btn-danger w-full py-3 flex justify-center items-center gap-2 text-sm"><LogOut className="w-4 h-4" /> Sair da conta</button>
      </div>
    </div>}
  </>;
};
export default BottomNav;
