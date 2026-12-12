import React, { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

// Capa do jogo em pé, como caixa na prateleira. Sem capa (ou capa quebrada),
// gera uma capa bonita com título e plataforma — nunca imagem quebrada.
const PALETTES = [
  ['#7a3b2e', '#5d2a20'], ['#16283f', '#0f1c2e'], ['#31556e', '#223e52'],
  ['#8a5a33', '#68401f'], ['#6b4a7a', '#4e355c'], ['#9a6b2f', '#75501f'],
  ['#7a2e3f', '#5c2130'], ['#2f5d5a', '#214542']
];

export const paletteFor = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTES[hash % PALETTES.length];
};

const CoverArt = ({ game, className = '', hidePlatform = false }) => {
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
        {!hidePlatform && <span className="cover-generated-platform">{game.platform || 'Jogo'}</span>}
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
