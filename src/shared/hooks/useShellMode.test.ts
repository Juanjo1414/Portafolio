/**
 * Pruebas unitarias de `useShellMode`.
 */

import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useShellMode } from './useShellMode';

function mockMediaQueries(results: Record<string, boolean>): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: results[query] ?? false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    })),
  });
}

describe('useShellMode', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it('devuelve mobile cuando el viewport es de hasta 767 px', () => {
    mockMediaQueries({
      '(max-width: 767px)': true,
      '(max-width: 1023px)': true,
      '(max-width: 1024px)': true,
      '(pointer: coarse)': true,
    });

    const { result } = renderHook(() => useShellMode());
    expect(result.current).toBe('mobile');
  });

  it('devuelve tablet entre 768 y 1023 px', () => {
    mockMediaQueries({
      '(max-width: 767px)': false,
      '(max-width: 1023px)': true,
      '(max-width: 1024px)': true,
      '(pointer: coarse)': false,
    });

    const { result } = renderHook(() => useShellMode());
    expect(result.current).toBe('tablet');
  });

  it('devuelve tablet en 1024 px con puntero táctil grueso', () => {
    mockMediaQueries({
      '(max-width: 767px)': false,
      '(max-width: 1023px)': false,
      '(max-width: 1024px)': true,
      '(pointer: coarse)': true,
    });

    const { result } = renderHook(() => useShellMode());
    expect(result.current).toBe('tablet');
  });

  it('devuelve desktop cuando el viewport es amplio', () => {
    mockMediaQueries({
      '(max-width: 767px)': false,
      '(max-width: 1023px)': false,
      '(max-width: 1024px)': false,
      '(pointer: coarse)': false,
    });

    const { result } = renderHook(() => useShellMode());
    expect(result.current).toBe('desktop');
  });
});
