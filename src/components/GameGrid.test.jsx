import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import GameGrid from './GameGrid';

const games = [
  { id: '1', name: 'Hades II', platform: 'PC', status: 'playing', favorite: true, rating: 5, releaseYear: 2025, coverImage: 'https://example.com/hades.jpg' },
  { id: '2', name: 'Celeste', platform: 'Nintendo Switch', status: 'completed', platinado: true, rating: 4 },
  { id: '3', name: 'Elden Ring', platform: 'PlayStation', status: 'backlog', rating: 0 }
];

test('grade densa mostra capa real, ícone de situação, favorito, 100% e estrelas', () => {
  const onOpen = jest.fn();
  const { container } = render(<GameGrid games={games} onOpen={onOpen} />);
  expect(screen.getByAltText('Capa de Hades II')).toBeTruthy();
  expect(container.querySelectorAll('.status-badge')).toHaveLength(3);
  expect(container.querySelector('.status-playing')).toBeTruthy();
  expect(container.querySelector('.status-completed')).toBeTruthy();
  expect(container.querySelector('.status-backlog')).toBeTruthy();
  expect(container.querySelector('.cover-favorite')).toBeTruthy();
  expect(screen.getByText(/100%/)).toBeTruthy();
  expect(screen.getByLabelText('Nota 5 de 5')).toBeTruthy();
  expect(screen.getByText('PC · 2025')).toBeTruthy();
  // Sem capa: arte gerada com título, nunca imagem quebrada
  expect(screen.getByLabelText('Capa gerada de Celeste')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Abrir Hades II, Jogando/ }));
  expect(onOpen).toHaveBeenCalledWith(games[0]);
});
