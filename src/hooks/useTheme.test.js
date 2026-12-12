import { act, renderHook } from '@testing-library/react';
import { initialTheme, THEME_KEY, useTheme } from './useTheme';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

test('sem preferência salva, segue o tema do aparelho', () => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  expect(initialTheme()).toBe('dark');
  window.matchMedia = jest.fn().mockReturnValue({ matches: false });
  expect(initialTheme()).toBe('light');
});

test('preferência salva vence o aparelho e alternar lembra a escolha', () => {
  localStorage.setItem(THEME_KEY, 'light');
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  const { result } = renderHook(() => useTheme());
  expect(result.current.theme).toBe('light');
  expect(document.documentElement.dataset.theme).toBe('light');
  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('dark');
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('light');
  expect(localStorage.getItem(THEME_KEY)).toBe('light');
});
