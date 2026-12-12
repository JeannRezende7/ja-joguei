import React from 'react';

// Ícone "Capa avaliada": capa de jogo em pé com estrelas da avaliação.
const AppIcon = ({ size = 40, className = '' }) => (
  <svg
    className={`app-icon ${className}`}
    width={size}
    height={size}
    viewBox="0 0 64 64"
    role="img"
    aria-label="Diário de Jogos"
  >
    <rect x="2" y="2" width="60" height="60" rx="15" fill="#211c16" />
    <rect x="17" y="9" width="30" height="40" rx="4" fill="#f6f1e7" />
    <rect x="17" y="9" width="7" height="40" rx="3.5" fill="#b34a2e" />
    <circle cx="38" cy="21" r="5.5" fill="#e8b95c" />
    <path d="M27 41 L34 30 L39 36 L43 32 L47 41 Z" fill="#315f7d" />
    {[24, 32, 40].map(cx => (
      <path
        key={cx}
        d={`M${cx} 51.5 l1.7 3.5 3.8.5 -2.8 2.7 .7 3.8 -3.4-1.8 -3.4 1.8 .7-3.8 -2.8-2.7 3.8-.5 Z`}
        fill="#e8b95c"
        transform="translate(-3.4 -4.5) scale(0.92)"
      />
    ))}
  </svg>
);

export default AppIcon;
