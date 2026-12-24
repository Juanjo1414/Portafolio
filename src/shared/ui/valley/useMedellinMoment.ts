/**
 * Mantiene al día el momento del día en Medellín mientras el sitio está abierto.
 */

import { useSyncExternalStore } from 'react';
import { type DayMoment, getMedellinMoment } from '@/shared/lib/medellin-moment';

const CHECK_EVERY_MS = 60_000;

function subscribe(onChange: () => void): () => void {
  const timer = window.setInterval(onChange, CHECK_EVERY_MS);
  return () => window.clearInterval(timer);
}

/**
 * Lee el momento actual del día en Medellín.
 *
 * @returns Franja del día. En el servidor siempre es `'night'`, para que el HTML
 * inicial sea igual para todos los visitantes.
 */
export function useMedellinMoment(): DayMoment {
  return useSyncExternalStore(
    subscribe,
    () => getMedellinMoment(new Date()),
    () => 'night',
  );
}
