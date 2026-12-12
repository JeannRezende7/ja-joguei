import { useEffect, useState } from 'react';
import { getInstallState, subscribeInstall, promptInstall } from '../pwa/installPrompt';

// Estado de instalação do PWA: se o navegador já liberou o convite
// (canInstall), se o app já está instalado/aberto como app (installed)
// e a plataforma, para mostrar as instruções certas quando não há convite.
export const useInstallPrompt = () => {
  const [state, setState] = useState(getInstallState);

  useEffect(() => subscribeInstall(() => setState(getInstallState())), []);

  return { ...state, promptInstall };
};

export default useInstallPrompt;
