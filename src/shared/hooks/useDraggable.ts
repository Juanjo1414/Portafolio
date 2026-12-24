'use client';

/**
 * Hook reutilizable para arrastrar elementos con Pointer Events y `requestAnimationFrame`.
 *
 * Funciona con mouse, pantallas táctiles y lápiz usando la misma API nativa de
 * la plataforma (sin librerías externas). Agrupa los movimientos con
 * `requestAnimationFrame` para evitar recálculos excesivos por píxel.
 */

import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef } from 'react';
import type { Position } from '@/core/window-manager/types';

/** Parámetros de configuración del hook `useDraggable`. */
export interface UseDraggableOptions {
  /** Posición inicial actual del elemento al comenzar el arrastre. */
  position: Position;
  /** Desactiva el arrastre (por ejemplo, cuando una ventana está maximizada). */
  disabled?: boolean;
  /** Se ejecuta al iniciar el arrastre (útil para enfocar la ventana). */
  onDragStart?: () => void;
  /** Recibe la posición propuesta en cada frame durante el arrastre. */
  onDrag: (nextPosition: Position) => void;
}

/**
 * Devuelve el manejador `onPointerDown` para acoplar a la barra de título de una ventana.
 *
 * @param options  Posición actual, bandera `disabled` y callbacks de arrastre.
 * @returns Objeto con `onPointerDown` listo para inyectar en el elemento arrastrable.
 */
export function useDraggable({
  position,
  disabled = false,
  onDragStart,
  onDrag,
}: UseDraggableOptions): {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
} {
  const latestOnDrag = useRef(onDrag);
  const latestOnDragStart = useRef(onDragStart);
  const rafId = useRef<number | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    latestOnDrag.current = onDrag;
    latestOnDragStart.current = onDragStart;
  }, [onDrag, onDragStart]);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (disabled || event.button !== 0) {
        return;
      }

      // Ignorar clics sobre botones o enlaces dentro de la barra de título
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, a, input, [data-no-drag="true"]')) {
        return;
      }

      event.preventDefault();
      latestOnDragStart.current?.();

      const startPointerX = event.clientX;
      const startPointerY = event.clientY;
      const originX = position.x;
      const originY = position.y;
      let pendingPosition: Position | null = null;

      const handlePointerMove = (moveEvent: PointerEvent): void => {
        pendingPosition = {
          x: originX + (moveEvent.clientX - startPointerX),
          y: originY + (moveEvent.clientY - startPointerY),
        };

        if (rafId.current === null) {
          rafId.current = requestAnimationFrame(() => {
            rafId.current = null;
            if (pendingPosition) {
              latestOnDrag.current(pendingPosition);
            }
          });
        }
      };

      const stopDragging = (): void => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', stopDragging);
        window.removeEventListener('pointercancel', stopDragging);
        cleanupRef.current = null;

        if (rafId.current !== null) {
          cancelAnimationFrame(rafId.current);
          rafId.current = null;
        }
        if (pendingPosition) {
          latestOnDrag.current(pendingPosition);
          pendingPosition = null;
        }
      };

      cleanupRef.current = stopDragging;
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', stopDragging);
      window.addEventListener('pointercancel', stopDragging);
    },
    [disabled, position.x, position.y],
  );

  return { onPointerDown };
}
