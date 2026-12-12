import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import GameForm from './GameForm';

const base = {
  name: 'Hades', platform: 'PC', rating: 5, status: 'playing', notes: 'Bom demais',
  tags: [], coverImage: 'https://img/atual.jpg', dateFinished: '', platinado: false,
  releaseYear: 2020, developer: 'Supergiant', synopsis: '',
  coverOptions: [
    { url: 'https://img/atual.jpg', source: 'Atual', label: 'Capa atual' },
    { url: 'https://img/steam.jpg', source: 'Steam', label: 'Capa vertical HD' },
    { url: 'https://img/rawg.jpg', source: 'RAWG', label: 'Arte principal' }
  ]
};

test('formulário não tem campo de tempo e permite trocar a capa sem perder dados', () => {
  const onChange = jest.fn();
  render(<GameForm formData={base} onChange={onChange} onToggleTag={jest.fn()} />);
  expect(screen.queryByLabelText(/Horas jogadas/)).toBeNull();
  expect(screen.queryByLabelText(/Minutos jogados/)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Mais detalhes/ }));
  expect(screen.queryByLabelText(/Horas/)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Usar capa Capa vertical HD de Steam/ }));
  expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
    coverImage: 'https://img/steam.jpg', name: 'Hades', notes: 'Bom demais', rating: 5
  }));
  expect(screen.getByRole('button', { name: /Buscar outras capas/ })).toBeTruthy();
});
