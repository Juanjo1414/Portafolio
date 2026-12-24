'use client';

/**
 * Tarjeta de Bienvenida de la primera visita (`WelcomeCard.tsx`).
 *
 * Siguiendo `docs/PLAN_IMPLEMENTACION.md` (sección 3.5), ofrece un saludo corto
 * y cuatro caminos claros en un solo clic para que cualquier visitante —técnico
 * o no— sepa qué hacer en los primeros 5 segundos sin leer instrucciones.
 *
 * Una vez que el usuario elige una opción o inicia el recorrido, se marca
 * `welcomeSeen` en `useSessionStore` para no repetirse en futuras visitas.
 */

import { Compass, FileText, FolderKanban, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { SITE_CONFIG } from '@/config/site';
import { resolveLocalized } from '@/core/content/selectors';
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';

/**
 * Tarjeta central mostrada en el escritorio únicamente durante la primera visita.
 *
 * @returns Saludo, cuatro botones grandes de acción e invitación al recorrido guiado.
 */
export function WelcomeCard(): ReactNode {
  const { locale, t } = useT();
  const { profile } = usePortfolioContent();
  const openApp = useWindowStore((s) => s.openApp);
  const markWelcomeSeen = useSessionStore((s) => s.markWelcomeSeen);
  const startTour = useSessionStore((s) => s.startTour);

  const handleOpen = (appId: AppId): void => {
    const app = getAppById(appId);
    if (app) {
      openApp(toWindowAppSpec(app, locale));
    }
    markWelcomeSeen();
  };

  return (
    <section
      aria-labelledby="desktop-hero-heading"
      data-testid="welcome-card"
      className="order-1 w-full max-w-2xl rounded-3xl border border-[var(--border-active)] bg-[var(--surface-window)] p-6 shadow-[var(--shadow-window)] backdrop-blur-xl lg:order-2 lg:mx-auto lg:my-auto lg:p-8"
    >
      <p className="font-mono text-xs tracking-wider text-[var(--accent)] uppercase">
        {SITE_CONFIG.osName} · v{SITE_CONFIG.version}
      </p>
      <h1
        id="desktop-hero-heading"
        className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
      >
        {t('welcome.greeting')} {profile.fullName}
      </h1>
      <p className="mt-1.5 text-sm font-medium text-[var(--text-secondary)]">
        {resolveLocalized(profile.headline, locale)}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
        {t('welcome.subtitle')}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleOpen('resume')}
          className="flex min-h-14 items-center gap-3 rounded-2xl bg-[var(--accent)] px-4 py-3 text-left text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
        >
          <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{t('welcome.ctaResume')}</span>
        </button>

        <button
          type="button"
          onClick={() => handleOpen('projects')}
          className="flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-3 text-left text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <FolderKanban className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('welcome.ctaProjects')}</span>
        </button>

        <button
          type="button"
          onClick={() => handleOpen('assistant')}
          className="flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-3 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <Sparkles className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('welcome.ctaAssistant')}</span>
        </button>

        <button
          type="button"
          onClick={markWelcomeSeen}
          className="flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-3 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <Compass className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('welcome.ctaExplore')}</span>
        </button>
      </div>

      <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={startTour}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>{t('welcome.startTour')}</span>
        </button>
      </div>
    </section>
  );
}
