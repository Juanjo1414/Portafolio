'use client';

/**
 * Aplica el tema, el color de acento y el fondo elegidos al documento HTML.
 *
 * Lo usan el escritorio (`OsRoot`) y la página `/cv`, para que la hoja de vida
 * respete el tema que el visitante ya eligió.
 */

import { useEffect } from 'react';
import { useSettingsStore, type ThemeMode } from '@/stores/settings-store';

/**
 * Resuelve el tema concreto cuando la preferencia es seguir al sistema.
 *
 * @param mode  Preferencia guardada.
 * @returns Tema para el atributo `data-theme`.
 */
function resolveEffectiveTheme(mode: ThemeMode): 'dark' | 'light' {
  if (mode !== 'system') {
    return mode;
  }
  if (typeof window.matchMedia !== 'function') {
    return 'dark';
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/** Mantiene los atributos visuales de `<html>` al día con la configuración. */
export function useAppearance(): void {
  const theme = useSettingsStore((s) => s.theme);
  const accent = useSettingsStore((s) => s.accent);
  const wallpaper = useSettingsStore((s) => s.wallpaper);

  useEffect(() => {
    const applyAppearance = (): void => {
      const { dataset } = document.documentElement;
      dataset.theme = resolveEffectiveTheme(theme);
      dataset.accent = accent;
      dataset.wallpaper = wallpaper;
    };

    applyAppearance();

    if (theme !== 'system' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const query = window.matchMedia('(prefers-color-scheme: light)');
    query.addEventListener('change', applyAppearance);
    return () => query.removeEventListener('change', applyAppearance);
  }, [accent, theme, wallpaper]);
}
