/**
 * Inicialización global del entorno de pruebas de Vitest (`jsdom`).
 *
 * Registra los matchers de `@testing-library/jest-dom`, limpia el DOM tras cada
 * prueba y provee implementaciones mínimas de APIs del navegador ausentes en
 * `jsdom` (`matchMedia` y `ResizeObserver`) para que los componentes responsivos
 * puedan probarse sin errores falsos.
 */

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

// `jsdom` no implementa `window.matchMedia`; definimos un mock seguro por defecto.
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

// `jsdom` no implementa `ResizeObserver`; lo definimos para componentes medibles.
if (typeof globalThis.ResizeObserver === 'undefined') {
  class ResizeObserverStub {
    observe(): void {
      // Sin efecto en entorno de prueba sintético.
    }
    unobserve(): void {
      // Sin efecto en entorno de prueba sintético.
    }
    disconnect(): void {
      // Sin efecto en entorno de prueba sintético.
    }
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

// `jsdom` imprime ruido si se llama `getContext('2d')` sin mock; devolvemos `null` por defecto.
if (typeof HTMLCanvasElement !== 'undefined') {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value: vi.fn(() => null),
  });
}
