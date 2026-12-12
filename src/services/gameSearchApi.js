// Busca automática de jogos em fontes públicas, normalizada para um formato
// único: { id, source, name, coverImage, releaseYear, genres[], platforms[],
// developer, synopsis, rating, steamId }
//
// Ordem das fontes:
// 1. RAWG (via função Netlify, chave no servidor) — melhor cobertura de
//    consoles e capas.
// 2. Steam (via função Netlify; a loja não libera CORS para o navegador) —
//    capa vertical oficial library_600x900, gêneros, desenvolvedora, sinopse.
// 3. Wikipedia PT (direto do navegador, CORS liberado) — último recurso,
//    útil para jogos antigos/consoles quando as outras falham.

const steamCover = (id) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900_2x.jpg`;
const steamCoverFallback = (id) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900.jpg`;

// Opções de capa para o jogador escolher a melhor: vertical primeiro,
// depois artes alternativas da mesma fonte, sempre deduplicadas.
export const coverOption = (url, source, label) => (url ? { url, source, label } : null);
export const dedupeCoverOptions = (options = []) => {
  const seen = new Set();
  return options.filter(option => {
    if (!option?.url || seen.has(option.url)) return false;
    seen.add(option.url);
    return true;
  });
};
const upgradeWikipediaCover = (url = '') => url.replace(/\/(\d+)px-/, '/800px-');

export const normalizeRawg = (game) => ({
  id: `rawg-${game.id}`,
  source: 'RAWG',
  name: game.name,
  coverImage: game.background_image || game.short_screenshots?.[0]?.image || '',
  coverOptions: dedupeCoverOptions([
    coverOption(game.background_image, 'RAWG', 'Arte principal'),
    ...(game.short_screenshots || []).slice(0, 5).map((shot, i) => coverOption(shot.image, 'RAWG', `Arte ${i + 2}`))
  ]),
  releaseYear: game.released ? new Date(game.released).getFullYear() : '',
  genres: (game.genres || []).map(g => g.name),
  platforms: (game.platforms || []).map(p => p.platform?.name).filter(Boolean),
  developer: '',
  synopsis: '',
  rating: game.rating || null
});

export const normalizeSteam = (item) => ({
  id: `steam-${item.id}`,
  source: 'Steam',
  steamId: item.id,
  name: item.name,
  coverImage: steamCover(item.id),
  coverFallback: steamCoverFallback(item.id),
  coverOptions: dedupeCoverOptions([
    coverOption(steamCover(item.id), 'Steam', 'Capa vertical HD'),
    coverOption(steamCoverFallback(item.id), 'Steam', 'Capa vertical'),
    coverOption(`https://cdn.cloudflare.steamstatic.com/steam/apps/${item.id}/capsule_616x353.jpg`, 'Steam', 'Arte da loja'),
    coverOption(`https://cdn.cloudflare.steamstatic.com/steam/apps/${item.id}/library_hero.jpg`, 'Steam', 'Arte panorâmica'),
    coverOption(item.tiny_image, 'Steam', 'Miniatura')
  ]),
  releaseYear: '',
  genres: [],
  platforms: [
    item.platforms?.windows && 'PC',
    item.platforms?.mac && 'macOS',
    item.platforms?.linux && 'Linux'
  ].filter(Boolean),
  developer: '',
  synopsis: '',
  rating: item.metascore ? Number(item.metascore) / 20 : null
});

export const normalizeWikipedia = (page) => ({
  id: `wiki-${page.pageid}`,
  source: 'Wikipedia',
  name: page.title,
  coverImage: upgradeWikipediaCover(page.thumbnail?.source || ''),
  coverOptions: dedupeCoverOptions([
    coverOption(upgradeWikipediaCover(page.thumbnail?.source || ''), 'Wikipedia', 'Capa'),
    coverOption(page.thumbnail?.source, 'Wikipedia', 'Capa (menor)')
  ]),
  releaseYear: '',
  genres: [],
  platforms: [],
  developer: '',
  synopsis: (page.extract || '').trim(),
  rating: null
});

const scoreResults = (results, query) => {
  const q = query.toLowerCase().trim();
  const words = q.split(/\s+/).filter(w => w.length > 2);
  return results
    .map(game => {
      const name = game.name.toLowerCase();
      let score = 0;
      if (name === q) score += 1000;
      if (name.includes(q)) score += 500;
      if (name.startsWith(q)) score += 300;
      if (words.length && words.every(w => name.includes(w))) score += 200;
      score += (game.rating || 0) * 10;
      if (game.coverImage) score += 25;
      return { ...game, relevanceScore: score };
    })
    .filter(game => game.relevanceScore > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
};

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

const searchRawg = async (query) => {
  const clean = query.toLowerCase().replace(/\b(of|the|a|an|and|in|on|at|to)\b/g, '').trim().replace(/\s+/g, ' ') || query;
  const data = await fetchJson(`/.netlify/functions/game-search?source=rawg&search=${encodeURIComponent(clean)}&page_size=20`);
  return (data.results || []).map(normalizeRawg);
};

const searchSteam = async (query) => {
  const data = await fetchJson(`/.netlify/functions/game-search?source=steam&search=${encodeURIComponent(query)}`);
  return (data.items || []).filter(item => item.type === 'app').map(normalizeSteam);
};

const searchWikipedia = async (query) => {
  const params = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: `${query} jogo eletrônico`,
    gsrlimit: '6', prop: 'pageimages|extracts', exintro: '1', explaintext: '1',
    exsentences: '2', piprop: 'thumbnail', pithumbsize: '800', format: 'json', origin: '*'
  });
  const data = await fetchJson(`https://pt.wikipedia.org/w/api.php?${params.toString()}`);
  return Object.values(data.query?.pages || {})
    .sort((a, b) => (a.index || 0) - (b.index || 0))
    .map(normalizeWikipedia);
};

export const searchGames = async (query) => {
  if (!query || query.trim().length < 2) return [];
  const attempts = [searchRawg, searchSteam, searchWikipedia];
  for (const attempt of attempts) {
    try {
      const results = scoreResults(await attempt(query.trim()), query.trim());
      if (results.length > 0) return results.slice(0, 10);
    } catch (error) {
      console.warn('Fonte de busca de jogos indisponível, tentando a próxima:', error.message);
    }
  }
  return [];
};

const similarName = (a = '', b = '') => {
  const clean = (v) => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const left = clean(a); const right = clean(b);
  if (!left || !right) return false;
  if (left === right || left.includes(right) || right.includes(left)) return true;
  const words = right.split(' ').filter(w => w.length > 2);
  return words.length > 0 && words.every(w => left.includes(w));
};

// Busca capas do mesmo jogo em todas as fontes ao mesmo tempo, para
// adicionar/editar oferecer opções de verdade (não só a primeira).
export const fetchCoverOptions = async (query, currentCover = '') => {
  const current = coverOption(currentCover, 'Atual', 'Capa atual');
  if (!query || query.trim().length < 2) return dedupeCoverOptions([current]);
  const settled = await Promise.allSettled([searchRawg(query.trim()), searchSteam(query.trim()), searchWikipedia(query.trim())]);
  const options = [current];
  settled.forEach(result => {
    if (result.status !== 'fulfilled') return;
    result.value
      .filter(game => similarName(game.name, query))
      .slice(0, 4)
      .forEach(game => options.push(...(game.coverOptions?.length ? game.coverOptions : [coverOption(game.coverImage, game.source, 'Capa')])));
  });
  return dedupeCoverOptions(options).slice(0, 18);
};

// Enriquece um resultado da Steam com gêneros, desenvolvedora, ano e sinopse.
export const fetchSteamDetails = async (result) => {
  if (!result?.steamId) return result;
  try {
    const data = await fetchJson(`/.netlify/functions/game-search?source=steam-details&id=${result.steamId}`);
    const details = data?.[result.steamId]?.data;
    if (!details) return result;
    const yearMatch = (details.release_date?.date || '').match(/\d{4}/);
    return {
      ...result,
      releaseYear: yearMatch ? Number(yearMatch[0]) : result.releaseYear,
      genres: (details.genres || []).map(g => g.description),
      developer: (details.developers || []).join(', '),
      synopsis: details.short_description || result.synopsis,
      platforms: [
        details.platforms?.windows && 'PC',
        details.platforms?.mac && 'macOS',
        details.platforms?.linux && 'Linux'
      ].filter(Boolean)
    };
  } catch {
    return result;
  }
};
