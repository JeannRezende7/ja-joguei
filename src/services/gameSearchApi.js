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

const steamCover = (id) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900.jpg`;

export const normalizeRawg = (game) => ({
  id: `rawg-${game.id}`,
  source: 'RAWG',
  name: game.name,
  coverImage: game.background_image || game.short_screenshots?.[0]?.image || '',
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
  coverFallback: item.tiny_image || '',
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
  coverImage: page.thumbnail?.source || '',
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
    exsentences: '2', piprop: 'thumbnail', pithumbsize: '400', format: 'json', origin: '*'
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
