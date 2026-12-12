import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DiaryView } from './AppContent';

const games = [
  { id: '1', name: 'Hades II', platform: 'PC', status: 'playing', rating: 5, hoursPlayed: 42, notes: 'Viciante demais.', createdAt: '2026-12-01T12:00:00Z', coverImage: 'https://example.com/hades.jpg' },
  { id: '2', name: 'Celeste', platform: 'Nintendo Switch', status: 'completed', rating: 5, hoursPlayed: 12, dateFinished: '2026-11-20', notes: 'Chorei no final.', favorite: true },
  { id: '3', name: 'Elden Ring', platform: 'PlayStation', status: 'backlog', rating: 0 }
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

test('Diário abre com estatísticas, jogando agora e anotações datadas, sem vitrine nem menu lateral', () => {
  render(<DiaryView {...props} />);
  expect(screen.getByRole('tab', { name: /Diário/ }).getAttribute('aria-selected')).toBe('true');
  expect(screen.getByRole('heading', { name: 'Meu diário de jogos' })).toBeTruthy();
  expect(screen.getByText('jogos registrados')).toBeTruthy();
  expect(screen.getByText('54h')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Jogando agora' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Anotações recentes' })).toBeTruthy();
  expect(screen.getByText('Viciante demais.')).toBeTruthy();
  expect(screen.queryByText(/vitrine/i)).toBeNull();
  expect(document.querySelector('.book-spine')).toBeNull();
});

test('aba Coleção tem busca, filtros com ícone e grade de capas com estrelas', () => {
  render(<DiaryView {...props} />);
  fireEvent.click(screen.getByRole('tab', { name: /Coleção/ }));
  expect(screen.getByRole('heading', { name: 'Todos os jogos' })).toBeTruthy();
  expect(screen.getByLabelText('Procurar jogo no diário')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Jogando' }));
  expect(props.onStatusChange).toHaveBeenCalledWith('playing');
  expect(screen.getByAltText('Capa de Hades II')).toBeTruthy();
  expect(screen.getAllByLabelText('Nota 5 de 5').length).toBeGreaterThan(0);
  fireEvent.click(screen.getAllByRole('button', { name: /Abrir Hades II/ })[0]);
  expect(props.onOpen).toHaveBeenCalledWith(games[0]);
});

test('aba Ano mostra retrospectiva, melhor do ano e zerados por mês', () => {
  render(<DiaryView {...props} />);
  fireEvent.click(screen.getByRole('tab', { name: /Ano/ }));
  expect(screen.getByRole('heading', { name: 'Meu ano em jogos' })).toBeTruthy();
  expect(screen.getByText('Melhor do ano')).toBeTruthy();
  expect(screen.getByRole('heading', { name: /novembro/i })).toBeTruthy();
  expect(screen.getAllByText('Chorei no final.').length).toBeGreaterThan(0);
});
