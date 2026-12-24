/**
 * Ruta SSR imprimible `/cv` (`src/app/cv/page.tsx`).
 *
 * Renderiza la hoja de vida completa en el servidor sin requerir JavaScript
 * obligatorio: ideal para reclutadores, buscadores e impresión a PDF (`@media print`).
 * Soporta `?lang=es` y `?lang=en`.
 */

import { ArrowLeft, Download } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { getCvPdfPath } from '@/core/content/selectors';
import type { Locale } from '@/core/content/types';
import { CvDocument, PrintCvButton } from '@/features/cv-document';
import { contentRepository } from '@/infrastructure/content/json-content-repository';
import { CvAppearance } from './CvAppearance';

/** Propiedades recibidas por el Server Component `/cv`. */
export interface CvPageProps {
  /** Parámetros de consulta de la URL (admite `?lang=es|en`). */
  searchParams: Promise<{ lang?: string }>;
}

/** Textos de la barra y de los buscadores en cada idioma. */
const PAGE_COPY = {
  es: {
    title: 'Hoja de vida',
    description: `Hoja de vida de ${SITE_CONFIG.authorName}, lista para leer, imprimir o descargar en PDF.`,
    language: 'Idioma',
    download: 'Descargar PDF',
    print: 'Imprimir',
  },
  en: {
    title: 'Resume',
    description: `Resume of ${SITE_CONFIG.authorName}, ready to read, print or download as PDF.`,
    language: 'Language',
    download: 'Download PDF',
    print: 'Print',
  },
} as const satisfies Record<Locale, Record<string, string>>;

/** Lee el idioma de la URL; cualquier valor desconocido cuenta como español. */
async function resolveCvLocale(searchParams: CvPageProps['searchParams']): Promise<Locale> {
  const { lang } = await searchParams;
  return lang === 'en' ? 'en' : 'es';
}

/**
 * Metadatos de `/cv` en el idioma pedido, con el enlace a la otra versión.
 *
 * @param props  Parámetros de URL (`lang`).
 * @returns Título, descripción y alternativas de idioma para buscadores.
 */
export async function generateMetadata({ searchParams }: CvPageProps): Promise<Metadata> {
  const locale = await resolveCvLocale(searchParams);
  return {
    title: PAGE_COPY[locale].title,
    description: PAGE_COPY[locale].description,
    alternates: {
      canonical: locale === 'en' ? '/cv?lang=en' : '/cv',
      languages: { es: '/cv', en: '/cv?lang=en' },
    },
  };
}

/**
 * Página SSR de hoja de vida en `/cv`.
 *
 * @param props  Parámetros de URL (`lang`).
 * @returns Vista imprimible completa alimentada directamente desde `content/`.
 */
export default async function CvPage({ searchParams }: CvPageProps): Promise<ReactNode> {
  const locale = await resolveCvLocale(searchParams);
  const copy = PAGE_COPY[locale];
  const content = contentRepository.getAll();
  const pdfHref = getCvPdfPath(content.profile, locale);

  return (
    <div
      lang={locale}
      className="cv-scroll-container h-dvh w-full overflow-x-hidden overflow-y-auto bg-[var(--surface-bg)] text-[var(--text-primary)]"
    >
      <CvAppearance locale={locale} />
      <header className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-taskbar)] px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <Link
            href="/?skip=1"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>
              {locale === 'en' ? `Back to ${SITE_CONFIG.osName}` : `Volver a ${SITE_CONFIG.osName}`}
            </span>
          </Link>

          <nav
            aria-label={copy.language}
            className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-0.5"
          >
            <Link
              href="/cv?lang=es"
              aria-current={locale === 'es' ? 'page' : undefined}
              className={`inline-flex min-h-10 items-center rounded-lg px-2.5 text-xs font-semibold ${locale === 'es' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-secondary)]'}`}
            >
              ES
            </Link>
            <Link
              href="/cv?lang=en"
              aria-current={locale === 'en' ? 'page' : undefined}
              className={`inline-flex min-h-10 items-center rounded-lg px-2.5 text-xs font-semibold ${locale === 'en' ? 'bg-[var(--accent)] text-[var(--accent-contrast)]' : 'text-[var(--text-secondary)]'}`}
            >
              EN
            </Link>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={pdfHref}
            download
            data-testid="cv-page-download-pdf"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{copy.download}</span>
          </a>

          <PrintCvButton label={copy.print} />
        </div>
      </header>

      <main className="px-4 py-6 sm:px-6 sm:py-10">
        <CvDocument content={content} locale={locale} />
      </main>
    </div>
  );
}
