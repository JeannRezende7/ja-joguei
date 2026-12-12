import React from 'react';
import { render, screen } from '@testing-library/react';
import { ShelfView } from './AppContent';

const games = [
  { id: '1', name: 'Hades II', platform: 'PC', status: 'playing', favorite: true, rating: 5, notes: 'Viciei no loop.' },
  { id: '2', name: 'Celeste', platform: 'Nintendo Switch', status: 'completed', rating: 5 }
];

const baseProps = {
  games,
  filteredGames: games,
  loading: false,
  onOpen: () => {},
  onAdd: () => {},
  searchTerm: '',
  onSearchChange: () => {},
  filterPlatform: 'all',
  onPlatformChange: () => {},
  sortOrder: 'recent',
  onSortChange: () => {},
  showStamps: true,
  showReflection: true,
  user: { displayName: 'Jeann', email: 'jeann@example.com' },
  onLogout: () => {},
  onExport: () => {},
  onOpenTrash: () => {},
  trashCount: 0,
  prefs: { stamps: true, reflection: true },
  onPrefsChange: () => {}
};

// QA: nenhuma divisória pode renderizar tela branca
test.each([
  ['vitrine', 'Minha vitrine'],
  ['playing', 'Jogando'],
  ['completed', 'Terminei'],
  ['backlog', 'Quero jogar'],
  ['favorites', 'Favoritos'],
  ['notes', 'Anotações'],
  ['options', 'Opções']
])('divisória %s renderiza sem tela branca', (section, title) => {
  const { container } = render(<ShelfView {...baseProps} section={section} />);
  expect(container.textContent.length).toBeGreaterThan(20);
  expect(screen.getByRole('heading', { name: title })).toBeTruthy();
});

test('anotações mostram a folha pautada com o texto do jogo', () => {
  render(<ShelfView {...baseProps} section="notes" />);
  expect(screen.getByText('Viciei no loop.')).toBeTruthy();
});
