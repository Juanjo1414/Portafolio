/**
 * Lógica pura para decidir el modo de interfaz (`mobile`, `tablet` o `desktop`).
 *
 * Centraliza los puntos de quiebre definidos en `docs/PLAN_IMPLEMENTACION.md`
 * (sección 9) para que los hooks de React, las pruebas unitarias y los
 * componentes compartan exactamente la misma regla sin duplicar números mágicos.
 */

/**
 * Modo de interfaz activo según el tamaño de pantalla y el tipo de puntero.
 *
 * - `mobile`: shell táctil con cuadrícula, dock inferior y apps a pantalla completa.
 * - `tablet`: escritorio con ventanas maximizadas por defecto y controles táctiles amplios.
 * - `desktop`: escritorio completo con ventanas flotantes arrastrables y redimensionables.
 */
export type ShellMode = 'mobile' | 'tablet' | 'desktop';

/** Ancho máximo (inclusive, en px) que se considera pantalla móvil. */
export const MOBILE_MAX_WIDTH = 767;

/** Ancho máximo (inclusive, en px) que se considera tablet en modo escritorio táctil. */
export const TABLET_MAX_WIDTH = 1023;

/**
 * Resuelve el modo de interfaz adecuado para el ancho y el puntero actual.
 *
 * Las pantallas táctiles con `pointer: coarse` en la frontera de 1024 px (por
 * ejemplo un iPad en horizontal) también usan `tablet` para priorizar ventanas
 * maximizadas y objetivos táctiles cómodos.
 *
 * @param width            Ancho del viewport en píxeles CSS.
 * @param isCoarsePointer  `true` cuando el puntero principal es táctil (`pointer: coarse`).
 * @returns El modo de interfaz que debe renderizarse.
 * @example
 * resolveShellMode(390, true);   // 'mobile'
 * resolveShellMode(768, true);   // 'tablet'
 * resolveShellMode(1440, false); // 'desktop'
 */
export function resolveShellMode(width: number, isCoarsePointer: boolean): ShellMode {
  if (width <= MOBILE_MAX_WIDTH) {
    return 'mobile';
  }
  if (width <= TABLET_MAX_WIDTH || (isCoarsePointer && width <= 1024)) {
    return 'tablet';
  }
  return 'desktop';
}
