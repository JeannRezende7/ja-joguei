import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BookSidebar from './BookSidebar';

test('divisórias navegam e menu recolhe/expande', () => {
  const onSectionChange = jest.fn();
  const onToggleCollapsed = jest.fn();
  const { rerender } = render(
    <BookSidebar section="vitrine" onSectionChange={onSectionChange} collapsed={false} onToggleCollapsed={onToggleCollapsed} counts={{ playing: 2 }} />
  );
  fireEvent.click(screen.getByRole('button', { name: /Jogando/ }));
  expect(onSectionChange).toHaveBeenCalledWith('playing');
  fireEvent.click(screen.getByRole('button', { name: 'Recolher menu lateral' }));
  expect(onToggleCollapsed).toHaveBeenCalled();

  rerender(
    <BookSidebar section="playing" onSectionChange={onSectionChange} collapsed onToggleCollapsed={onToggleCollapsed} />
  );
  // Recolhido: rótulos somem, mas cada divisória continua acessível pelo nome
  expect(screen.getByRole('button', { name: 'Expandir menu lateral' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Anotações' }));
  expect(onSectionChange).toHaveBeenCalledWith('notes');
});
