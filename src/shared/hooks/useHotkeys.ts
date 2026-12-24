'use client';

/**
 * Hook declarativo para atajos de teclado globales de JuanjoOS (`useHotkeys`).
 *
 * Permite registrar combinaciones seguras que no chocan con el navegador
 * (`Alt + W` para cerrar, `Alt + M` para minimizar, `Ctrl + K` para buscar,
 * `Escape` para cerrar menús), evitando dispararse mientras el usuario escribe
 * en un campo de texto salvo que se indique lo contrario.
 */

import { useEffect, useRef } from 'react';

/** Definición individual de un atajo de teclado. */
export interface HotkeyBinding {
  /** Tecla principal (en minúsculas, ej. `'w'`, `'m'`, `'k'`, `'escape'`). */
  key: string;
  /** Requiere `Alt` presionado. */
  alt?: boolean;
  /** Requiere `Ctrl` o `Cmd` presionado. */
  ctrlOrMeta?: boolean;
  /** Permite disparar el atajo aunque el foco esté dentro de un input o textarea. */
  allowInInput?: boolean;
  /** Acción a ejecutar al coincidir el atajo. */
  handler: () => void;
}

/**
 * Registra una lista de atajos de teclado sobre `window` y los limpia al desmontar.
 *
 * @param bindings  Arreglo de atajos activos.
 */
export function useHotkeys(bindings: readonly HotkeyBinding[]): void {
  const latestBindings = useRef(bindings);

  useEffect(() => {
    latestBindings.current = bindings;
  }, [bindings]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      const inEditable = Boolean(
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable),
      );

      for (const binding of latestBindings.current) {
        if (event.key.toLowerCase() !== binding.key.toLowerCase()) continue;
        if (Boolean(binding.alt) !== event.altKey) continue;
        if (Boolean(binding.ctrlOrMeta) !== (event.ctrlKey || event.metaKey)) continue;
        if (inEditable && !binding.allowInInput) continue;

        event.preventDefault();
        binding.handler();
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
