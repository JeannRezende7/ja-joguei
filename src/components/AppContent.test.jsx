import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ShelfView } from './AppContent';

const games = [
  { id: '1', name: 'Hades II', platform: 'PC', status: 'playing', notes: 'Viciante demais.' },
  { id: '2', name: 'Celeste', platform: 'Nintendo Switch', status: 'completed' }
];

const props = {
  games, filteredGames: games, loading: false,
  onOpen: jest.fn(), onAdd: jest.fn(),
  searchTerm: '', onSearchChange: jest.fn(),
  filterStatus: 'all', onStatusChange: jest.fn(),
  filterPlatform: 'all', onPlatformChange: jest.fn(),
  sortOrder: 'recent', onSortChange: jest.fn(),
  onlyFavorites: false, onToggleFavorites: jest.fn()
};

test('navegação anterior: Minha vitrine, busca e etiquetas no topo, sem menu lateral', () => {
  render(<ShelfView {...props} />);
  expect(screen.getByRole('heading', { name: 'Minha vitrine' })).toBeTruthy();
  expect(screen.getByLabelText('Procurar jogo na vitrine')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Todos' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Jogando' })).toBeTruthy();
  expect(screen.getByRole('button', { name: /Favoritos/ })).toBeTruthy();
  expect(document.querySelector('.book-spine')).toBeNull();
});

test('etiquetas de situação filtram e Anotações abre a lista sem tela branca', () => {
  render(<ShelfView {...props} />);
  fireEvent.click(screen.getByRole('button', { name: 'Jogando' }));
  expect(props.onStatusChange).toHaveBeenCalledWith('playing');
  fireEvent.click(screen.getByRole('button', { name: /Anotações/ }));
  expect(screen.getByRole('heading', { name: 'Minhas anotações' })).toBeTruthy();
  expect(screen.getByText('Viciante demais.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Anotações/ }));
  expect(screen.getByRole('heading', { name: 'Minha vitrine' })).toBeTruthy();
});
