'use client';

/**
 * Hook que detecta si el usuario prefiere reducir el movimiento en su sistema.
 *
 * Escucha la media query `(prefers-reduced-motion: reduce)` de forma segura en
 * SSR y actualiza reactivamente si el usuario cambia la preferencia del SO.
 */

import { useEffect, useState } from 'react';

/**
 * Devuelve `true` cuando el sistema operativo solicita reducir animaciones.
 *
 * @returns Booleano reactivo indicando preferencia de movimiento reducido.
 */
export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = (): void => setPrefersReduced(mediaQuery.matches);
    sync();

    mediaQuery.addEventListener('change', sync);
    return () => mediaQuery.removeEventListener('change', sync);
  }, []);

  return prefersReduced;
}
