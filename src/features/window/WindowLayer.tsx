'use client';

/**
 * Capa de ventanas activas (`WindowLayer`).
 *
 * Lee las ventanas abiertas de `useWindowStore`, resuelve dinámicamente el
 * componente de cada app desde `APPS_REGISTRY` usando `React.lazy` memorizado
 * por `AppId` (carga perezosa real) y las renderiza dentro de `WindowFrame`.
 */

import { AnimatePresence } from 'motion/react';
import { type ComponentType, lazy, type ReactNode, Suspense } from 'react';
import { type AppComponentProps, getAppById } from '@/config/apps';
import type { AppId } from '@/core/window-manager/types';
import { useHotkeys } from '@/shared/hooks/useHotkeys';
import { useT } from '@/shared/i18n/useT';
import { useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { WindowFrame } from './WindowFrame';

const lazyAppCache = new Map<AppId, ComponentType<AppComponentProps>>();

/**
 * Devuelve (y memoriza) el componente perezoso `React.lazy` para un `AppId`.
 *
 * @param appId  Identificador de la app registrada.
 * @returns Componente perezoso o `null` si el `AppId` no existe en el registro.
 */
function getLazyAppComponent(appId: AppId): ComponentType<AppComponentProps> | null {
  const cached = lazyAppCache.get(appId);
  if (cached) {
    return cached;
  }

  const definition = getAppById(appId);
  if (!definition) {
    return null;
  }

  const LazyComponent = lazy(definition.load);
  lazyAppCache.set(appId, LazyComponent);
  return LazyComponent;
}

/** Propiedades opcionales recibidas por `WindowLayer`. */
export interface WindowLayerProps {
  /** Activa adaptaciones táctiles de tablet (sin tirador de redimensionamiento). */
  isTablet?: boolean;
}

/**
 * Renderiza todas las ventanas abiertas y conecta los atajos de teclado
 * globales de ventana (`Alt + W` cerrar, `Alt + M` minimizar). Las minimizadas
 * siguen montadas, pero ocultas, para no perder lo que la persona escribió.
 *
 * @param props  Configuración opcional del modo tablet.
 * @returns Capa superpuesta con todas las ventanas abiertas.
 */
export function WindowLayer({ isTablet = false }: WindowLayerProps = {}): ReactNode {
  const { t } = useT();
  const windows = useWindowStore((s) => s.windows);
  const focusedId = useWindowStore((s) => s.focusedId);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
  const toggleMaximize = useWindowStore((s) => s.toggleMaximize);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const moveWindow = useWindowStore((s) => s.moveWindow);
  const resizeWindow = useWindowStore((s) => s.resizeWindow);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  useHotkeys([
    {
      key: 'w',
      alt: true,
      handler: () => {
        if (focusedId) closeWindow(focusedId);
      },
    },
    {
      key: 'm',
      alt: true,
      handler: () => {
        if (focusedId) minimizeWindow(focusedId);
      },
    },
  ]);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      <AnimatePresence>
        {windows.map((win) => {
          const app = getAppById(win.appId);
          const AppComponent = getLazyAppComponent(win.appId);
          if (!app || !AppComponent) {
            return null;
          }

          return (
            <WindowFrame
              key={win.id}
              win={{ ...win, title: t(app.titleKey) }}
              icon={app.icon}
              isFocused={focusedId === win.id}
              disableMotion={reducedMotion}
              disableResize={isTablet}
              onFocus={() => focusWindow(win.id)}
              onMinimize={() => minimizeWindow(win.id)}
              onToggleMaximize={() => toggleMaximize(win.id)}
              onClose={() => closeWindow(win.id)}
              onMove={(pos) => moveWindow(win.id, pos)}
              onResize={(size) => resizeWindow(win.id, size)}
            >
              <Suspense
                fallback={
                  <div
                    role="status"
                    className="flex h-full items-center justify-center p-6 text-sm text-[var(--text-secondary)]"
                  >
                    {t('window.loading')}
                  </div>
                }
              >
                <AppComponent windowId={win.id} props={win.props} />
              </Suspense>
            </WindowFrame>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
