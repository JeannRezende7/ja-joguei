import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import GameShelf, { spineFor } from './GameShelf';

const games = [
  { id: '1', name: 'Hades II', platform: 'PC', status: 'playing', favorite: true },
  { id: '2', name: 'Celeste', platform: 'Nintendo Switch', status: 'completed', platinado: true },
  { id: '3', name: 'Elden Ring', platform: 'PlayStation', status: 'backlog' }
];

test('estante agrupa por situação e abre o livro ao tocar', () => {
  const onOpen = jest.fn();
  render(<GameShelf games={games} onOpen={onOpen} />);
  expect(screen.getByText('Jogando')).toBeTruthy();
  expect(screen.getByText('Terminei')).toBeTruthy();
  expect(screen.getByText('Quero jogar')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Abrir Hades II/ }));
  expect(onOpen).toHaveBeenCalledWith(games[0]);
});

test('lombada é estável para o mesmo jogo', () => {
  expect(spineFor('Hades II')).toEqual(spineFor('Hades II'));
  expect(spineFor('Hades II').height).toBeGreaterThanOrEqual(158);
});
