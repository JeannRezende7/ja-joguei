import React, { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

// Capa do jogo em pé, como caixa na prateleira. Sem capa (ou capa quebrada),
// gera uma capa bonita com título e plataforma — nunca imagem quebrada.
const PALETTES = [
  ['#14532d', '#052e16'], ['#7c2d12', '#431407'], ['#1e3a8a', '#172554'],
  ['#581c87', '#2e1065'], ['#831843', '#500724'], ['#134e4a', '#042f2e'],
  ['#713f12', '#422006'], ['#374151', '#111827']
];

export const paletteFor = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTES[hash % PALETTES.length];
};

const CoverArt = ({ game, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const src = usedFallback ? game.coverFallback : game.coverImage;
  const [from, to] = paletteFor(game.name);

  if (!src || failed) {
    return (
      <div
        className={`cover-art cover-generated ${className}`}
        style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
        role="img"
        aria-label={`Capa gerada de ${game.name}`}
      >
        <span className="cover-generated-platform">{game.platform || 'Jogo'}</span>
        <span className="cover-generated-title">{game.name}</span>
        <Gamepad2 className="cover-generated-icon" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Capa de ${game.name}`}
      loading="lazy"
      decoding="async"
      className={`cover-art ${className}`}
      onError={() => {
        if (!usedFallback && game.coverFallback) setUsedFallback(true);
        else setFailed(true);
      }}
    />
  );
};

export default CoverArt;
