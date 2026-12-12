import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import GameShelf, { platformBand } from './GameShelf';

const games = [
  { id: '1', name: 'Hades II', platform: 'PC', status: 'playing', favorite: true, rating: 5, releaseYear: 2025, coverImage: 'https://example.com/hades.jpg' },
  { id: '2', name: 'Celeste', platform: 'Nintendo Switch', status: 'completed', platinado: true },
  { id: '3', name: 'Elden Ring', platform: 'PlayStation', status: 'backlog' }
];

test('estante agrupa por situação e abre o jogo ao tocar no case', () => {
  const onOpen = jest.fn();
  render(<GameShelf games={games} onOpen={onOpen} />);
  expect(screen.getByRole('heading', { name: 'Jogando' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Terminei' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Quero jogar' })).toBeTruthy();
  // Carimbo de situação na capa, sem menu lateral
  expect(document.querySelectorAll('.case-stamp')).toHaveLength(3);
  fireEvent.click(screen.getByRole('button', { name: /Abrir Hades II/ }));
  expect(onOpen).toHaveBeenCalledWith(games[0]);
});

test('vitrine mostra capa real flutuando e etiqueta com plataforma, ano e nota', () => {
  render(<GameShelf games={games} onOpen={() => {}} />);
  expect(screen.getByAltText('Capa de Hades II')).toBeTruthy();
  expect(screen.getByText('Switch')).toBeTruthy();
  expect(screen.getByText('PlayStation')).toBeTruthy();
  expect(screen.getByText(/PC · 2025 · ★ 5/)).toBeTruthy();
  // Sem capa: arte gerada com título, nunca imagem quebrada
  expect(screen.getByLabelText('Capa gerada de Celeste')).toBeTruthy();
});

test('faixa da plataforma segue a cor da caixa de verdade', () => {
  expect(platformBand('PlayStation 5')).toEqual({ label: 'PlayStation', color: '#1f4e9e' });
  expect(platformBand('Xbox Series S/X').color).toBe('#2e7d32');
  expect(platformBand('Nintendo Switch').color).toBe('#c62828');
  expect(platformBand('PC').color).toBe('#2b2b30');
  expect(platformBand('Outro').label).toBe('Outro');
});
