import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import InstallApp from './InstallApp';
import { __resetInstallPromptForTests } from '../pwa/installPrompt';

const setUserAgent = (ua) => {
  Object.defineProperty(window.navigator, 'userAgent', { value: ua, configurable: true });
};

const fireInstallPrompt = (outcome = 'accepted') => {
  const event = new Event('beforeinstallprompt');
  event.prompt = jest.fn();
  event.userChoice = Promise.resolve({ outcome });
  act(() => { window.dispatchEvent(event); });
  return event;
};

beforeEach(() => {
  setUserAgent('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36');
  __resetInstallPromptForTests();
});

test('sem convite do navegador, botão abre instruções do Android', () => {
  render(<InstallApp variant="button" />);
  fireEvent.click(screen.getByRole('button', { name: /Instalar app/ }));
  expect(screen.getByRole('dialog', { name: /Instalar o Diário de Jogos/ })).toBeTruthy();
  expect(screen.getByText(/menu ⋮ do Chrome/)).toBeTruthy();
  expect(screen.getByText(/Adicionar à tela inicial/)).toBeTruthy();
});

test('com convite do navegador, botão abre o convite nativo e some ao aceitar', async () => {
  render(<InstallApp variant="button" />);
  const event = fireInstallPrompt('accepted');
  fireEvent.click(screen.getByRole('button', { name: /Instalar app/ }));
  expect(event.prompt).toHaveBeenCalled();
  await waitFor(() => expect(screen.queryByRole('button', { name: /Instalar app/ })).toBeNull());
});

test('ícone do cabeçalho só aparece quando o navegador libera o convite', () => {
  render(<InstallApp variant="icon" />);
  expect(screen.queryByRole('button', { name: 'Instalar app' })).toBeNull();
  fireInstallPrompt();
  expect(screen.getByRole('button', { name: 'Instalar app' })).toBeTruthy();
});

test('no iPhone, instruções são pelo Compartilhar do Safari', () => {
  setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1');
  render(<InstallApp variant="menu" />);
  fireEvent.click(screen.getByRole('button', { name: /Instalar app/ }));
  expect(screen.getByText(/Compartilhar, na barra do Safari/)).toBeTruthy();
  expect(screen.getByText(/Adicionar à Tela de Início/)).toBeTruthy();
});

test('já instalado (appinstalled), a opção some', () => {
  render(<InstallApp variant="button" />);
  expect(screen.getByRole('button', { name: /Instalar app/ })).toBeTruthy();
  act(() => { window.dispatchEvent(new Event('appinstalled')); });
  expect(screen.queryByRole('button', { name: /Instalar app/ })).toBeNull();
});
