// Captura do convite de instalação do PWA (beforeinstallprompt).
//
// O navegador dispara esse evento uma vez, cedo, e só quando o app cumpre
// os critérios de instalação (manifest válido, service worker, HTTPS).
// Guardamos o evento aqui, num módulo único importado logo na abertura,
// para o botão "Instalar app" poder usá-lo depois — no login ou já
// dentro do diário. Nada disso escreve no Firestore: é só o aparelho.

let deferredPrompt = null;
let installed = false;
const listeners = new Set();

const notify = () => listeners.forEach((listener) => listener());

export const isStandalone = () => {
  if (typeof window === 'undefined') return false;
  const displayMode = window.matchMedia
    ? window.matchMedia('(display-mode: standalone)').matches
    : false;
  // iOS Safari não usa display-mode; usa navigator.standalone.
  return displayMode || window.navigator.standalone === true;
};

export const isIOS = () => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua)
    || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
};

export const isAndroid = () => {
  if (typeof window === 'undefined') return false;
  return /android/i.test(window.navigator.userAgent || '');
};

if (typeof window !== 'undefined') {
  installed = isStandalone();
  window.addEventListener('beforeinstallprompt', (event) => {
    // Sem isso o Chrome mostra o mini-infobar dele; preferimos o nosso botão.
    event.preventDefault();
    deferredPrompt = event;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferredPrompt = null;
    notify();
  });
}

export const getInstallState = () => ({
  canInstall: Boolean(deferredPrompt) && !installed,
  installed,
  isIOS: isIOS(),
  isAndroid: isAndroid()
});

export const subscribeInstall = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Mostra o convite nativo do navegador. Retorna 'accepted', 'dismissed'
// ou null quando não há convite guardado (aí mostramos as instruções).
export const promptInstall = async () => {
  if (!deferredPrompt) return null;
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  notify();
  promptEvent.prompt();
  try {
    const choice = await promptEvent.userChoice;
    if (choice && choice.outcome === 'accepted') {
      installed = true;
      notify();
    }
    return choice ? choice.outcome : null;
  } catch (error) {
    return null;
  }
};

// Só para testes: volta o módulo ao estado inicial.
export const __resetInstallPromptForTests = () => {
  deferredPrompt = null;
  installed = isStandalone();
  notify();
};
