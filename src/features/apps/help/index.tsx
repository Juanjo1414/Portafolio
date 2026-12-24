'use client';

/**
 * Aplicación "Ayuda" (`src/features/apps/help/`).
 *
 * Presenta preguntas frecuentes en lenguaje simple obtenidas exclusivamente de
 * `content/site-guide.json`, filtrables por categoría, junto con accesos directos
 * para repetir el recorrido guiado, restablecer el escritorio o abrir el asistente IA.
 */

import { Compass, RotateCcw, Sparkles } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { getSiteGuideByCategory, resolveLocalized } from '@/core/content/selectors';
import type { SiteGuideEntry } from '@/core/content/types';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';

type CategoryFilter = 'all' | SiteGuideEntry['category'];

const CATEGORY_OPTIONS: ReadonlyArray<{
  value: CategoryFilter;
  labelKey:
    | 'help.allCategories'
    | 'help.category.navegacion'
    | 'help.category.cv'
    | 'help.category.proyectos'
    | 'help.category.asistente'
    | 'help.category.accesibilidad';
}> = [
  { value: 'all', labelKey: 'help.allCategories' },
  { value: 'navegacion', labelKey: 'help.category.navegacion' },
  { value: 'cv', labelKey: 'help.category.cv' },
  { value: 'proyectos', labelKey: 'help.category.proyectos' },
  { value: 'asistente', labelKey: 'help.category.asistente' },
  { value: 'accesibilidad', labelKey: 'help.category.accesibilidad' },
];

/**
 * Componente principal de la app Ayuda.
 *
 * @returns Preguntas frecuentes desde `site-guide.json` y acciones de soporte.
 */
export default function HelpApp(): ReactNode {
  const { locale, t } = useT();
  const { siteGuide } = usePortfolioContent();
  const startTour = useSessionStore((s) => s.startTour);
  const resetDesktop = useWindowStore((s) => s.resetDesktop);
  const openApp = useWindowStore((s) => s.openApp);

  const [category, setCategory] = useState<CategoryFilter>('all');

  const entries = useMemo(
    () => getSiteGuideByCategory(siteGuide, category === 'all' ? undefined : category),
    [category, siteGuide],
  );

  const handleOpenAssistant = (): void => {
    const assistant = getAppById('assistant');
    if (assistant) {
      openApp(toWindowAppSpec(assistant, locale));
    }
  };

  return (
    <div className="flex h-full flex-col gap-5 overflow-x-hidden overflow-y-auto p-5 sm:p-6">
      <header className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          {t('help.heading')}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">{t('help.subtitle')}</p>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={startTour}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>{t('help.repeatTour')}</span>
        </button>

        <button
          type="button"
          onClick={handleOpenAssistant}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
        >
          <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('help.openAssistant')}</span>
        </button>

        <button
          type="button"
          onClick={resetDesktop}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t('help.resetDesktop')}</span>
        </button>
      </div>

      <div
        role="group"
        aria-label="Filtrar preguntas de ayuda"
        className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
      >
        {CATEGORY_OPTIONS.map((option) => {
          const active = category === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(option.value)}
              className={cn(
                'min-h-11 shrink-0 rounded-lg border px-3 py-1 text-xs font-medium transition-colors sm:min-h-9',
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
              )}
            >
              {t(option.labelKey)}
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        {entries.map((entry, index) => (
          <details
            key={entry.id}
            open={index === 0}
            className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4 open:border-[var(--border-active)]"
          >
            <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--text-primary)] marker:hidden">
              {resolveLocalized(entry.question, locale)}
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {resolveLocalized(entry.answer, locale)}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
