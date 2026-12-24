'use client';

/**
 * Composition root en el cliente de JuanjoOS (`OsRoot`).
 *
 * Conecta las implementaciones concretas de infraestructura (`BrowserStorage`)
 * con los stores de Zustand, sincroniza los atributos `data-theme`, `data-accent`
 * y `lang` en el documento HTML, y compone las capas visuales del sistema
 * operativo (`Desktop`, `WindowLayer` y `Taskbar`).
 */

import { type ReactNode, useEffect } from 'react';
import type { PortfolioContent } from '@/core/content/types';
import { Desktop } from '@/features/desktop';
import { Taskbar } from '@/features/taskbar';
import { WindowLayer } from '@/features/window';
import { BrowserStorage } from '@/infrastructure/storage/browser-storage';
import { LocaleProvider } from '@/shared/i18n/useT';
import { PortfolioContentProvider } from '@/shared/ui/ContentProvider';
import { useSettingsStore } from '@/stores/settings-store';

/** Propiedades de entrada del shell cliente principal. */
export interface OsRootProps {
  /** Contenido del portafolio cargado y validado en el servidor. */
  content: PortfolioContent;
}

/**
 * Resuelve el tema efectivo (`dark` o `light`) cuando la preferencia es `system`.
 *
 * @param mode  Preferencia almacenada (`dark`, `light` o `system`).
 * @returns Tema concreto para aplicar en `data-theme`.
 */
function resolveEffectiveTheme(mode: 'dark' | 'light' | 'system'): 'dark' | 'light' {
  if (mode !== 'system') {
    return mode;
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

/**
 * Raíz interactiva del sistema operativo JuanjoOS.
 *
 * @param props  Contenido validado inyectado desde el Server Component `page.tsx`.
 * @returns Escritorio interactivo completo con ventanas y barra de tareas.
 */
export function OsRoot({ content }: OsRootProps): ReactNode {
  const theme = useSettingsStore((s) => s.theme);
  const accent = useSettingsStore((s) => s.accent);
  const locale = useSettingsStore((s) => s.locale);
  const hydrate = useSettingsStore((s) => s.hydrate);

  useEffect(() => {
    hydrate(new BrowserStorage());
  }, [hydrate]);

  useEffect(() => {
    const applyTheme = (): void => {
      const effective = resolveEffectiveTheme(theme);
      document.documentElement.dataset.theme = effective;
      document.documentElement.dataset.accent = accent;
      document.documentElement.lang = locale;
    };

    applyTheme();

    if (theme === 'system' && typeof window.matchMedia === 'function') {
      const mq = window.matchMedia('(prefers-color-scheme: light)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [accent, locale, theme]);

  return (
    <LocaleProvider locale={locale}>
      <PortfolioContentProvider content={content}>
        <Desktop />
        <WindowLayer />
        <Taskbar />
      </PortfolioContentProvider>
    </LocaleProvider>
  );
}
