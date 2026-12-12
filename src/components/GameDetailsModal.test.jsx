import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import GameDetailsModal from './GameDetailsModal';

const game = {
  id: '1', name: 'Celeste', platform: 'Nintendo Switch', status: 'completed',
  rating: 4, hoursPlayed: 12, minutesPlayed: 30, notes: 'Chorei no final.',
  dateFinished: '2026-11-20', favorite: false
};

test('folha do diário avalia, muda situação, favorita e guarda anotação, sem campo de tempo', async () => {
  const onPatch = jest.fn().mockResolvedValue(undefined);
  const onQuickStatus = jest.fn();
  const onToggleFavorite = jest.fn();
  render(
    <GameDetailsModal
      game={game}
      onClose={jest.fn()}
      onEdit={jest.fn()}
      onDelete={jest.fn()}
      onQuickStatus={onQuickStatus}
      onToggleFavorite={onToggleFavorite}
      onPatch={onPatch}
    />
  );
  expect(screen.getByRole('heading', { name: 'Celeste' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Dar nota 5 de 5' }));
  expect(onPatch).toHaveBeenCalledWith(game, { rating: 5 }, expect.any(String));
  fireEvent.click(screen.getByRole('button', { name: /Jogando/ }));
  expect(onQuickStatus).toHaveBeenCalledWith(game, 'playing');
  fireEvent.click(screen.getByRole('button', { name: /Favoritar/ }));
  expect(onToggleFavorite).toHaveBeenCalledWith(game);

  fireEvent.change(screen.getByLabelText('Anotação sobre Celeste'), { target: { value: 'Obra-prima.' } });
  fireEvent.click(screen.getByRole('button', { name: /Guardar anotação/ }));
  expect(onPatch).toHaveBeenCalledWith(game, { notes: 'Obra-prima.' }, expect.any(String));

  // Horas antigas aparecem como registro, mas não há campo para editar tempo.
  expect(screen.getByText(/12h 30min jogadas/)).toBeTruthy();
  expect(screen.queryByLabelText('Horas')).toBeNull();
  expect(screen.queryByRole('button', { name: /Guardar horas/ })).toBeNull();
});
