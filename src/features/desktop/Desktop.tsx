'use client';

/**
 * Escritorio principal de JuanjoOS (`Desktop`).
 *
 * Muestra el fondo configurable, una franja superior discreta con la identidad
 * del perfil (leída desde `PortfolioContent`, nunca escrita a mano), los
 * accesos directos de un solo clic, la pista suave por inactividad y, cuando no
 * hay ventanas visibles, la tarjeta de Bienvenida (primera visita) o una guía
 * compacta para que nunca exista una pantalla vacía.
 */

import { FileText, FolderKanban } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { getAppById, getDesktopApps, toWindowAppSpec } from '@/config/apps';
import { resolveLocalized } from '@/core/content/selectors';
import type { AppId } from '@/core/window-manager/types';
import { InactivityHint, WelcomeCard } from '@/features/onboarding';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSessionStore } from '@/stores/session-store';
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
  const welcomeSeen = useSessionStore((s) => s.welcomeSeen);
  const markWelcomeSeen = useSessionStore((s) => s.markWelcomeSeen);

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
    markWelcomeSeen();
    openApp(toWindowAppSpec(app, locale));
  };

  return (
    <main
      aria-label={t('desktop.regionLabel')}
      className="relative flex h-dvh w-full overflow-hidden pb-[84px]"
    >
      <DesktopBackground />

      <div className="relative z-10 flex min-h-0 shrink-0 flex-col gap-3 p-3">
        <nav
          aria-label={t('desktop.appsLabel')}
          className="flex min-h-0 flex-1 flex-col flex-wrap content-start gap-1"
        >
          {desktopApps.map((app) => (
            <DesktopIcon
              key={app.id}
              app={app}
              isOpen={openAppIds.has(app.id)}
              onOpen={() => handleOpenById(app.id)}
            />
          ))}
        </nav>

        <InactivityHint />
      </div>

      {!hasVisibleWindows &&
        (welcomeSeen ? (
          <section
            aria-labelledby="desktop-hero-heading"
            className="relative z-10 flex flex-1 flex-col items-center px-6 pt-[12vh] text-center"
          >
            <h1
              id="desktop-hero-heading"
              className="desktop-label text-4xl font-semibold tracking-tight text-balance lg:text-5xl"
            >
              {profile.fullName}
            </h1>
            <p className="desktop-label mt-3 max-w-xl text-sm text-balance">
              {resolveLocalized(profile.headline, locale)}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => handleOpenById('resume')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>{t('desktop.openResumeCta')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenById('projects')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-window)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
              >
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                <span>{t('desktop.openProjectsCta')}</span>
              </button>
            </div>
          </section>
        ) : (
          <WelcomeCard />
        ))}
    </main>
  );
}
