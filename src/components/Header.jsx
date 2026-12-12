import React, { useEffect, useRef, useState } from 'react';
import { Download, LogOut, Moon, MoreHorizontal, Plus, Sun, Trash2 } from 'lucide-react';
import AppIcon from './AppIcon';
import InstallApp from './InstallApp';

const Header = ({ user, theme, onToggleTheme, onLogout, onExport, onAdd, onOpenTrash, trashCount = 0 }) => {
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menu) return undefined;
    const close = (event) => { if (!menuRef.current?.contains(event.target)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  const item = (Icon, label, action) => (
    <button onClick={() => { setMenu(false); action(); }} className="menu-item">
      <Icon className="w-4 h-4" style={{ color: 'var(--muted)' }} /> {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md" style={{ background: 'var(--header)', borderBottom: '1px solid var(--line)' }}>
      <div className="app-container h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <AppIcon size={40} />
          <div className="min-w-0">
            <h1 className="text-[19px] sm:text-[21px] leading-none font-black truncate">Diário de Jogos</h1>
            <p className="hidden sm:block text-xs font-semibold truncate mt-1" style={{ color: 'var(--muted)' }}>o que joguei, o que achei</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <InstallApp variant="icon" />
          <button
            onClick={onToggleTheme}
            className="icon-button"
            aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={onAdd} className="btn-primary px-3.5 sm:px-5 py-2.5 text-sm flex items-center gap-1.5" aria-label="Registrar jogo">
            <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Registrar jogo</span>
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
                <InstallApp variant="menu" onClose={() => setMenu(false)} />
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
