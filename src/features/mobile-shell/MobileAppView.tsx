'use client';

/**
 * Vista de aplicación a pantalla completa para el shell móvil (`MobileAppView`).
 *
 * Carga el componente de la aplicación de forma perezosa desde `APPS_REGISTRY`
 * (mismo principio OCP que `WindowLayer` en escritorio), muestra una barra
 * superior pegajosa con el botón «← Inicio» y el acceso rápido de Ayuda («?»),
 * y respeta las áreas seguras (`safe-area-inset`) y `dvh` en móviles.
 */

import { ArrowLeft, HelpCircle } from 'lucide-react';
import { type ComponentType, createElement, lazy, type ReactNode, Suspense } from 'react';
import { type AppComponentProps, APPS_REGISTRY, getAppById } from '@/config/apps';
import type { AppId, WindowState } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { AppIcon } from '@/shared/ui/AppIcon';

// Construimos los componentes perezosos a nivel de módulo para respetar `react-hooks/static-components`
// y evitar recrearlos durante el render.
const LAZY_MOBILE_APPS = new Map<AppId, ComponentType<AppComponentProps>>(
  APPS_REGISTRY.map((app) => [app.id, lazy(app.load)]),
);

/** Propiedades recibidas por `MobileAppView`. */
export interface MobileAppViewProps {
  /** Estado de la ventana activa mostrada a pantalla completa. */
  win: WindowState;
  /** Cierra la app actual y vuelve a la pantalla de inicio móvil. */
  onBackHome: () => void;
  /** Abre la app de Ayuda directamente desde la barra superior. */
  onOpenHelp: () => void;
}

/**
 * Renderiza una aplicación registrada ocupando toda la pantalla en móvil.
 *
 * @param props  Ventana activa y callbacks de navegación.
 * @returns Contenedor a pantalla completa con barra superior pegajosa y cuerpo desplazable.
 */
export function MobileAppView({ win, onBackHome, onOpenHelp }: MobileAppViewProps): ReactNode {
  const { t } = useT();
  const app = getAppById(win.appId);
  const AppComponent = LAZY_MOBILE_APPS.get(win.appId);

  if (!app || !AppComponent) {
    return null;
  }

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-app-title"
      data-testid={`mobile-app-view-${win.appId}`}
      className="fixed inset-0 z-20 flex h-dvh w-full flex-col bg-[var(--surface-bg)] text-[var(--text-primary)]"
    >
      <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-titlebar)] px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur-xl">
        <button
          type="button"
          onClick={onBackHome}
          aria-label={t('mobile.backHomeAria')}
          data-testid="mobile-back-home"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('mobile.backHome')}</span>
        </button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 px-1">
          <AppIcon name={app.icon} className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <h1
            id="mobile-app-title"
            className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)]"
          >
            {t(app.titleKey)}
          </h1>
        </div>

        {win.appId !== 'help' ? (
          <button
            type="button"
            onClick={onOpenHelp}
            title={t('taskbar.helpShortcut')}
            aria-label={t('mobile.helpAria')}
            data-testid="mobile-app-help"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <span aria-hidden="true" className="h-11 w-11 shrink-0" />
        )}
      </header>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-[var(--surface-window-body)] pb-[max(1rem,env(safe-area-inset-bottom))]">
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
          {createElement(AppComponent, { windowId: win.id, props: win.props })}
        </Suspense>
      </div>
    </section>
  );
}
