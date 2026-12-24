'use client';

/**
 * Hook reactivo sobre `window.matchMedia` sin *hydration mismatch*.
 *
 * Usa `useSyncExternalStore` en lugar de `useState` + `useEffect` para cumplir
 * con las reglas de React 19 y garantizar que durante el SSR y la hidratación
 * inicial se devuelva siempre `defaultValue`, evitando parpadeos o errores de
 * discrepancia entre servidor y cliente.
 */

import { useSyncExternalStore } from 'react';

/**
 * Escucha una consulta media CSS y devuelve si coincide actualmente.
 *
 * @param query         Expresión CSS válida para `matchMedia` (ej. `'(max-width: 767px)'`).
 * @param defaultValue  Valor devuelto en el servidor antes de montar en el cliente.
 * @returns `true` si la media query coincide actualmente; de lo contrario `false`.
 */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const subscribe = (onStoreChange: () => void): (() => void) => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return () => undefined;
    }
    const mediaQueryList = window.matchMedia(query);
    mediaQueryList.addEventListener('change', onStoreChange);
    return () => mediaQueryList.removeEventListener('change', onStoreChange);
  };

  const getSnapshot = (): boolean => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return defaultValue;
    }
    return window.matchMedia(query).matches;
  };

  const getServerSnapshot = (): boolean => defaultValue;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
