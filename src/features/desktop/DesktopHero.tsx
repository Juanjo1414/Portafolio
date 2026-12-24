'use client';

/**
 * Presentación del escritorio: a qué se dedica Juan José y los dos caminos principales.
 *
 * Con el fondo del valle el nombre ya se ve gigante detrás de las montañas, así
 * que aquí solo queda para lectores de pantalla. Con los otros fondos se muestra.
 */

import { FileText, FolderKanban } from 'lucide-react';
import type { ReactNode } from 'react';
import { resolveLocalized } from '@/core/content/selectors';
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSettingsStore } from '@/stores/settings-store';

/** Propiedades de `DesktopHero`. */
export interface DesktopHeroProps {
  /** Abre una app por su identificador. */
  onOpen: (appId: AppId) => void;
}

/**
 * Titular del escritorio con accesos a la hoja de vida y a los proyectos.
 *
 * @param props  Acción para abrir una app.
 * @returns Sección visible mientras no haya ventanas abiertas.
 */
export function DesktopHero({ onOpen }: DesktopHeroProps): ReactNode {
  const { locale, t } = useT();
  const { profile } = usePortfolioContent();
  const nameIsInTheSky = useSettingsStore((s) => s.wallpaper) === 'valley';

  return (
    <section
      aria-labelledby="desktop-hero-heading"
      className="desktop-enter short:hidden relative z-10 flex flex-1 flex-col items-center gap-4 px-6 pt-[4.5vh] text-center lg:pr-[12rem]"
    >
      <h1
        id="desktop-hero-heading"
        className={cn(
          nameIsInTheSky
            ? 'sr-only'
            : 'desktop-label font-display text-7xl font-black text-balance uppercase',
        )}
      >
        {profile.fullName}
      </h1>
      <p className="desktop-label max-w-lg text-base font-medium text-balance">
        {resolveLocalized(profile.headline, locale)}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => onOpen('resume')}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>{t('desktop.openResumeCta')}</span>
        </button>
        <button
          type="button"
          onClick={() => onOpen('projects')}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-window)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <FolderKanban className="h-4 w-4" aria-hidden="true" />
          <span>{t('desktop.openProjectsCta')}</span>
        </button>
      </div>
    </section>
  );
}
