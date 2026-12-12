import { normalizeRawg, normalizeSteam, normalizeWikipedia, dedupeCoverOptions } from './gameSearchApi';

test('normalizeRawg extrai capa, ano, gêneros e plataformas', () => {
  const game = normalizeRawg({
    id: 1, name: 'Zelda', background_image: 'https://img/z.jpg', released: '2017-03-03',
    genres: [{ name: 'Adventure' }], platforms: [{ platform: { name: 'Nintendo Switch' } }], rating: 4.8
  });
  expect(game.coverImage).toBe('https://img/z.jpg');
  expect(game.releaseYear).toBe(2017);
  expect(game.genres).toEqual(['Adventure']);
  expect(game.platforms).toEqual(['Nintendo Switch']);
});

test('normalizeSteam usa capa vertical oficial', () => {
  const game = normalizeSteam({ id: 1145360, name: 'Hades', tiny_image: 'https://img/t.jpg', platforms: { windows: true } });
  expect(game.coverImage).toContain('/1145360/library_600x900_2x.jpg');
  expect(game.coverOptions.length).toBeGreaterThan(2);
  expect(game.coverOptions[0].label).toContain('vertical');
  expect(game.coverFallback).toContain('/1145360/library_600x900.jpg');
  expect(game.platforms).toEqual(['PC']);
});

test('normalizeWikipedia traz sinopse e capa quando existem', () => {
  const game = normalizeWikipedia({ pageid: 9, title: 'Chrono Trigger', thumbnail: { source: 'https://img/c.jpg' }, extract: 'RPG clássico.' });
  expect(game.synopsis).toBe('RPG clássico.');
  expect(game.coverImage).toBe('https://img/c.jpg');
});

test('dedupeCoverOptions remove capas repetidas e vazias', () => {
  expect(dedupeCoverOptions([{ url: 'a' }, { url: 'a' }, { url: '' }, null, { url: 'b' }]).map(o => o.url)).toEqual(['a', 'b']);
});
