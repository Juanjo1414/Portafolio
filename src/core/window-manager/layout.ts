/**
 * Cálculos geométricos puros para posicionar y acotar ventanas en pantalla.
 *
 * Garantiza dos reglas esenciales de usabilidad (`AGENTS.md`, sección 7):
 * 1. Ninguna ventana puede quedar fuera del área visible ni perder su barra de título
 *    (siempre permanecen visibles al menos `MIN_VISIBLE_TITLEBAR_PX` píxeles).
 * 2. Al abrir varias ventanas seguidas, cada una aparece ligeramente desplazada en
 *    cascada para no ocultar por completo la ventana anterior.
 */

import type { Position, Size, ViewportConstraints, WindowState } from './types';

/** Altura reservada por defecto para la barra de tareas inferior. */
export const DEFAULT_TASKBAR_HEIGHT = 84;

/** Margen mínimo en píxeles que siempre debe quedar accesible de la barra de título. */
export const MIN_VISIBLE_TITLEBAR_PX = 40;

/** Desplazamiento en píxeles entre ventanas consecutivas abiertas en cascada. */
export const CASCADE_STEP_PX = 32;

/** Margen lateral e inicial en píxeles respecto al borde del escritorio. */
export const DESKTOP_PADDING_PX = 24;

/**
 * Calcula el área útil del escritorio descontando la barra de tareas.
 *
 * @param constraints  Dimensiones del viewport y altura opcional de la barra de tareas.
 * @returns El tamaño útil disponible para las ventanas.
 */
export function getWorkArea(constraints: ViewportConstraints): Size {
  const taskbarHeight = constraints.taskbarHeight ?? DEFAULT_TASKBAR_HEIGHT;
  return {
    width: Math.max(320, Math.floor(constraints.viewport.width)),
    height: Math.max(240, Math.floor(constraints.viewport.height - taskbarHeight)),
  };
}

/**
 * Acota el tamaño de una ventana para que respete su mínimo pero nunca supere el área útil.
 *
 * @param desired      Tamaño solicitado por el usuario o por la configuración de la app.
 * @param minSize      Tamaño mínimo de la aplicación.
 * @param constraints  Restricciones del escritorio.
 * @returns Tamaño seguro dentro de los límites del viewport.
 */
export function clampSizeToViewport(
  desired: Size,
  minSize: Size,
  constraints: ViewportConstraints,
): Size {
  const workArea = getWorkArea(constraints);
  const effectiveMinWidth = Math.min(minSize.width, workArea.width);
  const effectiveMinHeight = Math.min(minSize.height, workArea.height);

  return {
    width: Math.round(Math.min(workArea.width, Math.max(effectiveMinWidth, desired.width))),
    height: Math.round(Math.min(workArea.height, Math.max(effectiveMinHeight, desired.height))),
  };
}

/**
 * Acota la posición y tamaño de una ventana para que nunca salga del área visible
 * y su barra de título permanezca siempre alcanzable.
 *
 * @param position     Posición propuesta.
 * @param size         Tamaño propuesto.
 * @param minSize      Tamaño mínimo permitido.
 * @param constraints  Dimensiones del viewport y barra de tareas.
 * @returns Posición y tamaño ajustados dentro de pantalla.
 */
export function clampToViewport(
  position: Position,
  size: Size,
  minSize: Size,
  constraints: ViewportConstraints,
): { position: Position; size: Size } {
  const workArea = getWorkArea(constraints);
  const safeSize = clampSizeToViewport(size, minSize, constraints);

  // Permitimos arrastrar parcialmente hacia los lados, pero dejando al menos
  // `MIN_VISIBLE_TITLEBAR_PX` visibles para poder agarrarla y traerla de vuelta.
  const minX = -safeSize.width + MIN_VISIBLE_TITLEBAR_PX;
  const maxX = Math.max(0, workArea.width - MIN_VISIBLE_TITLEBAR_PX);
  const maxY = Math.max(0, workArea.height - MIN_VISIBLE_TITLEBAR_PX);

  const clampedX = Math.round(Math.min(maxX, Math.max(minX, position.x)));
  const clampedY = Math.round(Math.min(maxY, Math.max(0, position.y)));

  return {
    position: { x: clampedX, y: clampedY },
    size: safeSize,
  };
}

/**
 * Calcula una posición escalonada (en cascada) para abrir una ventana nueva sin
 * tapar exactamente la anterior, centrando la primera ventana de forma armónica.
 *
 * @param existingWindows  Ventanas ya presentes en el escritorio.
 * @param size             Tamaño deseado de la nueva ventana.
 * @param constraints      Dimensiones del viewport y barra de tareas.
 * @returns Posición inicial segura dentro del área útil.
 */
export function cascadePosition(
  existingWindows: readonly WindowState[],
  size: Size,
  constraints: ViewportConstraints,
): Position {
  const workArea = getWorkArea(constraints);
  const safeWidth = Math.min(size.width, workArea.width);
  const safeHeight = Math.min(size.height, workArea.height);

  // La posición base queda ligeramente centrada para una primera impresión equilibrada.
  const baseX = Math.max(DESKTOP_PADDING_PX, Math.floor((workArea.width - safeWidth) / 2) - 40);
  const baseY = Math.max(DESKTOP_PADDING_PX, Math.floor((workArea.height - safeHeight) / 2) - 24);

  const visibleCount = existingWindows.filter((win) => win.status !== 'minimized').length;
  const slot = visibleCount % 6;

  const candidateX = baseX + slot * CASCADE_STEP_PX;
  const candidateY = baseY + slot * CASCADE_STEP_PX;

  const maxX = Math.max(0, workArea.width - safeWidth);
  const maxY = Math.max(0, workArea.height - safeHeight);

  return {
    x: Math.round(Math.min(maxX, Math.max(0, candidateX))),
    y: Math.round(Math.min(maxY, Math.max(0, candidateY))),
  };
}
