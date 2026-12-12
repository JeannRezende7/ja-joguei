import { useCallback, useEffect, useState } from 'react';

export const THEME_KEY = 'diario-de-jogos-theme';

export const initialTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (error) { /* armazenamento indisponível: segue o aparelho */ }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
};

// Tema claro/escuro obrigatório: segue o aparelho ao abrir, botão lua/sol
// alterna e a preferência fica lembrada neste aparelho.
export const useTheme = () => {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* sem persistência */ }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(current => (current === 'dark' ? 'light' : 'dark')), []);
  return { theme, toggleTheme };
};
