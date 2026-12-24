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
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';

const PRIMARY_STYLE =
  'flex min-h-11 items-center gap-3 rounded-2xl bg-[var(--accent)] px-4 text-left text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90';
const SECONDARY_STYLE =
  'flex min-h-11 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]';

/**
 * Aviso de bienvenida en el escritorio únicamente durante la primera visita.
 *
 * @returns Saludo, cuatro botones de acción e invitación al recorrido guiado.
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
      className="absolute right-4 bottom-[100px] z-20 flex max-h-[calc(100dvh-120px)] w-[min(24rem,calc(100%-9rem))] flex-col gap-3 overflow-y-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-window)] p-5 shadow-[var(--shadow-window)]"
    >
      <h1
        id="desktop-hero-heading"
        className="text-xl font-semibold tracking-tight text-balance text-[var(--text-primary)]"
      >
        {t('welcome.greeting')} {profile.fullName}
      </h1>
      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        {t('welcome.subtitle')}
      </p>

      <div className="grid gap-2">
        <button type="button" onClick={() => handleOpen('resume')} className={PRIMARY_STYLE}>
          <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('welcome.ctaResume')}</span>
        </button>
        <button type="button" onClick={() => handleOpen('projects')} className={SECONDARY_STYLE}>
          <FolderKanban className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('welcome.ctaProjects')}</span>
        </button>
        <button type="button" onClick={() => handleOpen('assistant')} className={SECONDARY_STYLE}>
          <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('welcome.ctaAssistant')}</span>
        </button>
        <button type="button" onClick={markWelcomeSeen} className={SECONDARY_STYLE}>
          <Compass className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('welcome.ctaExplore')}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={startTour}
        className="min-h-11 text-sm font-medium text-[var(--accent)] hover:underline"
      >
        {t('welcome.startTour')}
      </button>
    </section>
  );
}
