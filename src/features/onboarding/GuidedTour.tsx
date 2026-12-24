'use client';

/**
 * Recorrido guiado opcional de 4 pasos (`GuidedTour.tsx`).
 *
 * Explica en lenguaje cotidiano cómo abrir secciones, controlar ventanas, usar
 * el menú de inicio con buscador y encontrar la hoja de vida y la ayuda. Puede
 * saltarse en cualquier momento o cerrarse con la tecla `Escape`.
 */

import { ArrowRight, Compass, X } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import type { TranslationKey } from '@/shared/i18n/es';
import { useT } from '@/shared/i18n/useT';
import { TOUR_TOTAL_STEPS, useSessionStore } from '@/stores/session-store';

const TOUR_STEPS: ReadonlyArray<{ titleKey: TranslationKey; bodyKey: TranslationKey }> = [
  { titleKey: 'tour.step1.title', bodyKey: 'tour.step1.body' },
  { titleKey: 'tour.step2.title', bodyKey: 'tour.step2.body' },
  { titleKey: 'tour.step3.title', bodyKey: 'tour.step3.body' },
  { titleKey: 'tour.step4.title', bodyKey: 'tour.step4.body' },
];

/**
 * Tarjeta flotante del recorrido guiado cuando `tourActive` es `true`.
 *
 * @returns Diálogo no modal saltable con progreso paso a paso.
 */
export function GuidedTour(): ReactNode {
  const { t } = useT();
  const tourActive = useSessionStore((s) => s.tourActive);
  const tourStep = useSessionStore((s) => s.tourStep);
  const nextTourStep = useSessionStore((s) => s.nextTourStep);
  const endTour = useSessionStore((s) => s.endTour);

  useEffect(() => {
    if (!tourActive) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        endTour();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [endTour, tourActive]);

  if (!tourActive) {
    return null;
  }

  const current = TOUR_STEPS[tourStep] ?? TOUR_STEPS[0]!;
  const isLast = tourStep + 1 >= TOUR_TOTAL_STEPS;

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby="guided-tour-title"
      data-testid="guided-tour"
      className="fixed right-4 bottom-[84px] left-4 z-40 mx-auto w-auto max-w-md rounded-3xl border border-[var(--border-active)] bg-[var(--surface-window)] p-5 shadow-[var(--shadow-window)] backdrop-blur-xl sm:right-6 sm:left-auto sm:mx-0"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-active)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs text-[var(--accent)]">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {t('tour.stepLabel')} {tourStep + 1} / {TOUR_TOTAL_STEPS}
          </span>
        </div>

        <button
          type="button"
          aria-label={t('tour.skip')}
          onClick={endTour}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <h2
        id="guided-tour-title"
        className="mt-3 text-base font-semibold tracking-tight text-[var(--text-primary)]"
      >
        {t(current.titleKey)}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
        {t(current.bodyKey)}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={endTour}
          className="min-h-10 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          {t('tour.skip')}
        </button>

        <button
          type="button"
          onClick={nextTourStep}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
        >
          <span>{isLast ? t('tour.finish') : t('tour.next')}</span>
          {!isLast && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
