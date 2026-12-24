'use client';

/**
 * Hook reutilizable para redimensionar una ventana con Pointer Events y `requestAnimationFrame`.
 *
 * Acoplado al tirador de la esquina inferior derecha de `WindowFrame`, calcula el
 * nuevo tamaño deseado y lo delega a `window-manager.ts`, que se encarga de
 * acotarlo contra `minSize` y el tamaño del viewport.
 */

import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef } from 'react';
import type { Size } from '@/core/window-manager/types';

/** Parámetros de configuración del hook `useResizable`. */
export interface UseResizableOptions {
  /** Dimensiones actuales de la ventana al iniciar el gesto. */
  size: Size;
  /** Desactiva el redimensionamiento (por ejemplo, si está maximizada o en tablet). */
  disabled?: boolean;
  /** Se ejecuta al comenzar a redimensionar. */
  onResizeStart?: () => void;
  /** Recibe el tamaño objetivo en cada frame. */
  onResize: (nextSize: Size) => void;
}

/**
 * Devuelve el manejador `onPointerDown` para el controlador de redimensionamiento.
 *
 * @param options  Tamaño actual, bandera `disabled` y callbacks.
 * @returns Manejador de eventos Pointer para el tirador de la esquina.
 */
export function useResizable({
  size,
  disabled = false,
  onResizeStart,
  onResize,
}: UseResizableOptions): {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
} {
  const latestOnResize = useRef(onResize);
  const latestOnResizeStart = useRef(onResizeStart);
  const rafId = useRef<number | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    latestOnResize.current = onResize;
    latestOnResizeStart.current = onResizeStart;
  }, [onResize, onResizeStart]);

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

      event.preventDefault();
      event.stopPropagation();
      latestOnResizeStart.current?.();

      const startPointerX = event.clientX;
      const startPointerY = event.clientY;
      const originWidth = size.width;
      const originHeight = size.height;
      let pendingSize: Size | null = null;

      const handlePointerMove = (moveEvent: PointerEvent): void => {
        pendingSize = {
          width: originWidth + (moveEvent.clientX - startPointerX),
          height: originHeight + (moveEvent.clientY - startPointerY),
        };

        if (rafId.current === null) {
          rafId.current = requestAnimationFrame(() => {
            rafId.current = null;
            if (pendingSize) {
              latestOnResize.current(pendingSize);
            }
          });
        }
      };

      const stopResizing = (): void => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', stopResizing);
        window.removeEventListener('pointercancel', stopResizing);
        cleanupRef.current = null;

        if (rafId.current !== null) {
          cancelAnimationFrame(rafId.current);
          rafId.current = null;
        }
        if (pendingSize) {
          latestOnResize.current(pendingSize);
          pendingSize = null;
        }
      };

      cleanupRef.current = stopResizing;
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', stopResizing);
      window.addEventListener('pointercancel', stopResizing);
    },
    [disabled, size.height, size.width],
  );

  return { onPointerDown };
}
