'use client';

/**
 * Vista de Modo reclutador dentro de JuanjoOS (`RecruiterView`).
 *
 * Reutiliza el mismo `CvDocument` de la ruta `/cv` para ofrecer a reclutadores
 * un resumen directo, descargable e imprimible sin ventanas ni distracciones,
 * manteniendo siempre un botón visible para volver al escritorio completo.
 */

import { ArrowLeft, Download, ExternalLink, Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getCvPdfPath } from '@/core/content/selectors';
import { CvDocument, PrintCvButton } from '@/features/cv-document';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSettingsStore } from '@/stores/settings-store';

/** Propiedades de `RecruiterView`. */
export interface RecruiterViewProps {
  /** Callback para regresar al escritorio o inicio móvil interactivo. */
  onExit: () => void;
}

/**
 * Pantalla ejecutiva de hoja de vida para reclutadores dentro del SO.
 *
 * @param props  Acción de salida hacia el escritorio interactivo.
 * @returns Vista desplazable con barra de acciones y `CvDocument`.
 */
export function RecruiterView({ onExit }: RecruiterViewProps): ReactNode {
  const { locale, t } = useT();
  const content = usePortfolioContent();
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const isLight = theme === 'light';
  const pdfHref = getCvPdfPath(content.profile, locale);

  return (
    <div
      data-testid="recruiter-view"
      className="h-dvh w-full overflow-x-hidden overflow-y-auto bg-[var(--surface-bg)] text-[var(--text-primary)]"
    >
      <header className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-taskbar)] px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            data-testid="recruiter-exit"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('recruiter.backToOs')}</span>
          </button>
          <span className="hidden font-mono text-xs text-[var(--text-muted)] md:inline">
            {t('recruiter.banner')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={pdfHref}
            download
            data-testid="recruiter-download-pdf"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t('recruiter.downloadPdf')}</span>
          </a>

          <PrintCvButton label={t('recruiter.print')} />

          <Link
            href={locale === 'en' ? '/cv?lang=en' : '/cv'}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
          >
            <span>/cv</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            title={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
            aria-label={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
            onClick={() => setTheme(isLight ? 'dark' : 'light')}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            {isLight ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main className="px-4 py-6 sm:px-6 sm:py-8">
        <CvDocument content={content} locale={locale} />
      </main>
    </div>
  );
}
