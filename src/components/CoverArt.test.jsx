import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CoverArt, { paletteFor } from './CoverArt';

test('sem capa, gera capa com título e plataforma', () => {
  render(<CoverArt game={{ name: 'Jogo Secreto', platform: 'PC', coverImage: '' }} />);
  expect(screen.getByText('Jogo Secreto')).toBeTruthy();
  expect(screen.getByText('PC')).toBeTruthy();
});

test('capa quebrada cai para a capa gerada', () => {
  render(<CoverArt game={{ name: 'Quebrado', platform: 'Xbox', coverImage: 'https://img/x.jpg' }} />);
  fireEvent.error(screen.getByAltText('Capa de Quebrado'));
  expect(screen.getByText('Quebrado')).toBeTruthy();
});

test('paletteFor é estável para o mesmo nome', () => {
  expect(paletteFor('Hades')).toEqual(paletteFor('Hades'));
});
