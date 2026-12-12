/* eslint-disable no-restricted-globals */
// Service worker do Diário de Jogos (PWA instalável).
//
// O que fica em cache é só o visual do app no aparelho: HTML/JS/CSS
// (precache do build), ícones, fontes e as capas dos jogos já vistas.
// Isso faz o app abrir rápido e abrir mesmo sem internet.
//
// O que NÃO passa por aqui: login (Firebase Auth), jogos salvos
// (Firestore) e buscas de jogos (RAWG/Steam/Wikipedia). Essas chamadas
// vão direto para a rede, como antes — instalar o app não cria nenhuma
// leitura ou escrita nova no banco.
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

clientsClaim();

// self.__WB_MANIFEST is the list of assets injected by workbox-webpack-plugin at build time.
precacheAndRoute(self.__WB_MANIFEST);

const fileExtensionRegexp = new RegExp('/[^/?]+\\.[^/]+$');

// Navegação: sempre entrega o app (index.html do precache), inclusive
// offline. Arquivos com extensão e rotas internas do Netlify ficam fora.
registerRoute(
  ({ request, url }) => {
    if (request.mode !== 'navigate') return false;
    if (url.pathname.startsWith('/_')) return false;
    if (url.pathname.match(fileExtensionRegexp)) return false;
    return true;
  },
  createHandlerBoundToURL(process.env.PUBLIC_URL + '/index.html')
);

// Imagens do próprio site (ícones etc.): mostra a guardada e atualiza atrás.
registerRoute(
  ({ url }) => url.origin === self.location.origin
    && /\.(png|jpe?g|svg|webp|ico)$/i.test(url.pathname),
  new StaleWhileRevalidate({
    cacheName: 'diario-images',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 })
    ]
  })
);

// Capas dos jogos vêm de fora (Steam/RAWG/Wikipedia) e são só endereços
// guardados no banco — a imagem em si fica em cache no aparelho para a
// coleção abrir rápido e continuar bonita offline. Limite de entradas
// para não encher o celular.
registerRoute(
  ({ request, url }) => request.destination === 'image'
    && url.origin !== self.location.origin,
  new CacheFirst({
    cacheName: 'diario-covers',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 })
    ]
  })
);

// Fontes do Google: folha de estilos atualiza atrás, arquivos da fonte
// ficam guardados (são imutáveis).
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new StaleWhileRevalidate({
    cacheName: 'diario-font-styles',
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })]
  })
);
registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'diario-fonts',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 })
    ]
  })
);

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
