import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

// Aviso amigável quando o aparelho fica sem internet. O visual do app
// abre do cache local (service worker), mas entrar na conta e sincronizar
// os jogos precisam de conexão — eles ficam salvos online.
const OfflineNotice = () => {
  const [offline, setOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="fixed left-1/2 -translate-x-1/2 bottom-5 z-[60] flex items-center gap-2.5 px-4 py-3 rounded-full text-[13px] font-bold max-w-[calc(100vw-2rem)]"
      style={{
        background: 'var(--surface)',
        color: 'var(--ink)',
        border: '1.5px solid var(--line-strong)',
        boxShadow: 'var(--shadow-lg)'
      }}
    >
      <WifiOff className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} aria-hidden="true" />
      <span>Você está offline. O diário abre do aparelho; entrar e sincronizar precisam de internet.</span>
    </div>
  );
};

export default OfflineNotice;
