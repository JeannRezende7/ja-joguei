// Compatibilidade: a busca antiga chamava esta função. A implementação
// atual vive em game-search.js (RAWG + Steam).
import handler from './game-search.js';

export default async (req) => {
  const url = new URL(req.url);
  url.searchParams.set('source', 'rawg');
  return handler(new Request(url.toString(), req));
};
