'use client';

/**
 * Escritorio principal de JuanjoOS (`Desktop`).
 *
 * Muestra el fondo técnico de telemetría, una franja superior discreta con la
 * identidad del perfil (leída desde `PortfolioContent`, nunca escrita a mano),
 * los accesos directos de un solo clic y una tarjeta de guía amable cuando no
 * hay ninguna ventana abierta para evitar pantallas vacías.
 */

import { FileText, FolderKanban } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { getAppById, getDesktopApps, toWindowAppSpec } from '@/config/apps';
import { SITE_CONFIG } from '@/config/site';
import { resolveLocalized } from '@/core/content/selectors';
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useWindowStore } from '@/stores/window-store';
import { DesktopBackground } from './DesktopBackground';
import { DesktopIcon } from './DesktopIcon';

/**
 * Lienzo principal del sistema operativo de escritorio.
 *
 * @returns Superficie del escritorio con accesos directos y sincronización de viewport.
 */
export function Desktop(): ReactNode {
  const { locale, t } = useT();
  const { profile } = usePortfolioContent();
  const windows = useWindowStore((s) => s.windows);
  const openApp = useWindowStore((s) => s.openApp);
  const setViewport = useWindowStore((s) => s.setViewport);

  // Sincroniza el tamaño real del navegador para acotar siempre las ventanas dentro de pantalla.
  useEffect(() => {
    const syncViewport = (): void => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, [setViewport]);

  const desktopApps = getDesktopApps();
  const openAppIds = new Set(windows.map((win) => win.appId));
  const hasVisibleWindows = windows.some((win) => win.status !== 'minimized');

  const handleOpenById = (appId: AppId): void => {
    const app = getAppById(appId);
    if (!app) return;
    openApp(toWindowAppSpec(app, locale));
  };

  return (
    <main
      aria-label={t('desktop.regionLabel')}
      className="relative flex h-dvh w-full flex-col overflow-hidden pb-[76px]"
    >
      <DesktopBackground />

      <header className="relative z-10 flex items-center justify-between gap-4 px-5 pt-4 pb-2">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 py-1.5 backdrop-blur-md">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent)]" />
          <span className="font-mono text-xs font-semibold tracking-wide text-[var(--text-primary)]">
            {SITE_CONFIG.osName}
          </span>
          <span aria-hidden="true" className="text-xs text-[var(--text-muted)]">
            ·
          </span>
          <span className="hidden text-xs text-[var(--text-secondary)] sm:inline">
            {profile.fullName}
          </span>
        </div>

        <p className="hidden font-mono text-xs text-[var(--text-muted)] md:block">
          {profile.location}
        </p>
      </header>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-3 pb-4 lg:flex-row lg:items-start lg:justify-between lg:overflow-hidden">
        <nav
          aria-label="Aplicaciones del escritorio"
          className="order-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:order-1 lg:grid-cols-1"
        >
          {desktopApps.map((app) => (
            <DesktopIcon
              key={app.id}
              app={app}
              isOpen={openAppIds.has(app.id)}
              onOpen={() => openApp(toWindowAppSpec(app, locale))}
            />
          ))}
        </nav>

        {!hasVisibleWindows && (
          <section
            aria-labelledby="desktop-hero-heading"
            className="order-1 w-full max-w-xl rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-window)] p-6 shadow-[var(--shadow-window)] backdrop-blur-xl lg:order-2 lg:mx-auto lg:my-auto lg:p-8"
          >
            <p className="font-mono text-xs tracking-wider text-[var(--accent)] uppercase">
              {SITE_CONFIG.osName} · v{SITE_CONFIG.version}
            </p>
            <h1
              id="desktop-hero-heading"
              className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
            >
              {profile.fullName}
            </h1>
            <p className="mt-2 text-sm font-medium text-[var(--text-secondary)]">
              {resolveLocalized(profile.headline, locale)}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
              {t('desktop.emptyDescription')}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleOpenById('resume')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>{t('desktop.openResumeCta')}</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenById('projects')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
              >
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                <span>{t('desktop.openProjectsCta')}</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
