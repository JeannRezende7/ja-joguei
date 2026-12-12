import React, { useEffect, useRef, useState } from 'react';
import { Download, LogOut, MoreHorizontal, Plus, Trash2 } from 'lucide-react';

const MiniSpines = () => (
  <span className="mini-spines" aria-hidden="true">
    <span style={{ height: 28, background: '#7a3b2e' }} />
    <span style={{ height: 34, background: '#496b4f' }} />
    <span style={{ height: 30, background: '#31556e' }} />
    <span style={{ height: 33, background: '#9a6b2f', transform: 'rotate(7deg)', transformOrigin: 'bottom left' }} />
  </span>
);

const Header = ({ user, onLogout, onExport, onAdd, onOpenTrash, trashCount = 0 }) => {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menu) return undefined;
    const close = (event) => { if (!menuRef.current?.contains(event.target)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  const item = (Icon, label, action) => (
    <button
      onClick={() => { setMenu(false); action(); }}
      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-left hover:bg-[#f8efdc] transition"
    >
      <Icon className="w-4 h-4" style={{ color: 'var(--muted)' }} /> {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md" style={{ background: 'rgba(241,231,211,.88)', borderBottom: '1px solid var(--line)' }}>
      <div className="app-container h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <MiniSpines />
          <div className="min-w-0">
            <h1 className="text-[22px] leading-none font-bold">Já Joguei</h1>
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--muted)' }}>minha estante de jogos</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={onAdd} className="btn-primary px-4 sm:px-5 py-2.5 text-sm flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Adicionar jogo</span><span className="sm:hidden">Adicionar</span>
          </button>
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenu(v => !v)} className="icon-button" aria-label="Mais opções" aria-expanded={menu}>
              <MoreHorizontal className="w-5 h-5" />
            </button>
            {menu && (
              <div className="absolute right-0 top-[calc(100%+8px)] w-60 surface-raised py-2 animate-fadeIn z-40">
                <div className="px-4 py-2 mb-1" style={{ borderBottom: '1px solid var(--line)' }}>
                  <div className="font-extrabold text-sm truncate">{user.displayName || 'Minha conta'}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--muted)' }}>{user.email}</div>
                </div>
                {item(Download, 'Exportar ranking', onExport)}
                {item(Trash2, trashCount > 0 ? `Lixeira (${trashCount})` : 'Lixeira', onOpenTrash)}
                {item(LogOut, 'Sair da conta', onLogout)}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
