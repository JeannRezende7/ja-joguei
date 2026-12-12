// Proxy de busca de jogos (RAWG + Steam) para o navegador não esbarrar em
// CORS nem expor a chave da RAWG. Uso:
//   /.netlify/functions/game-search?source=rawg&search=zelda
//   /.netlify/functions/game-search?source=steam&search=hades
//   /.netlify/functions/game-search?source=steam-details&id=1145360
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export default async (req) => {
  try {
    const url = new URL(req.url);
    const source = url.searchParams.get('source') || 'rawg';
    const search = url.searchParams.get('search') || '';

    if (source === 'rawg') {
      const key = process.env.RAWG_KEY;
      if (!key) return json({ error: 'RAWG_KEY não configurada', results: [] }, 200);
      const pageSize = url.searchParams.get('page_size') || '20';
      const rawgUrl =
        `https://api.rawg.io/api/games?key=${encodeURIComponent(key)}` +
        `&search=${encodeURIComponent(search)}&page_size=${encodeURIComponent(pageSize)}&ordering=-relevance`;
      const r = await fetch(rawgUrl);
      return new Response(await r.text(), { status: r.status, headers: { 'content-type': 'application/json' } });
    }

    if (source === 'steam') {
      const steamUrl = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(search)}&l=portuguese&cc=BR`;
      const r = await fetch(steamUrl, { headers: { 'accept-language': 'pt-BR' } });
      return new Response(await r.text(), { status: r.status, headers: { 'content-type': 'application/json' } });
    }

    if (source === 'steam-details') {
      const id = url.searchParams.get('id') || '';
      if (!/^\d+$/.test(id)) return json({ error: 'id inválido' }, 400);
      const detailsUrl = `https://store.steampowered.com/api/appdetails?appids=${id}&l=portuguese&cc=BR`;
      const r = await fetch(detailsUrl, { headers: { 'accept-language': 'pt-BR' } });
      return new Response(await r.text(), { status: r.status, headers: { 'content-type': 'application/json' } });
    }

    return json({ error: 'source desconhecida' }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
};
