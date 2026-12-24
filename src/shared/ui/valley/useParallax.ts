/**
 * Profundidad del valle: mueve las capas según la posición del puntero.
 *
 * Escribe dos variables CSS en el elemento y deja el movimiento a los estilos, de
 * modo que React no vuelve a dibujar nada mientras se mueve el ratón.
 */

import { type RefObject, useEffect } from 'react';

/**
 * Actualiza `--valley-x` y `--valley-y` (de −1 a 1) en el elemento.
 *
 * @param ref      Elemento que contiene las capas.
 * @param enabled  Desactivado cuando se pide menos movimiento.
 */
export function useParallax(ref: RefObject<HTMLElement | null>, enabled: boolean): void {
  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element) return undefined;

    let frame = 0;
    const handleMove = (event: PointerEvent): void => {
      // En pantallas táctiles el "puntero" salta de un toque a otro y marearía.
      if (event.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth) * 2 - 1;
        const y = (event.clientY / window.innerHeight) * 2 - 1;
        element.style.setProperty('--valley-x', x.toFixed(3));
        element.style.setProperty('--valley-y', y.toFixed(3));
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handleMove);
    };
  }, [enabled, ref]);
}
