/**
 * Página 404 del portafolio.
 *
 * Reemplaza la de Next.js, que sale en inglés y repite el título, y ofrece dos
 * salidas: volver al inicio o abrir la hoja de vida.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ES_MESSAGES } from '@/shared/i18n/es';

export const metadata: Metadata = {
  title: ES_MESSAGES['notFound.title'],
  robots: { index: false },
};

/**
 * Muestra el aviso de página inexistente con enlaces de regreso.
 *
 * @returns Página estática en español, el idioma por defecto del sitio.
 */
export default function NotFound(): ReactNode {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--surface-bg)] px-6 text-center text-[var(--text-primary)]">
      <p className="font-mono text-sm text-[var(--accent)]">404</p>
      <h1 className="text-2xl font-semibold tracking-tight">{ES_MESSAGES['notFound.title']}</h1>
      <p className="max-w-sm text-sm text-[var(--text-secondary)]">
        {ES_MESSAGES['notFound.body']}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-contrast)] hover:opacity-90"
        >
          {ES_MESSAGES['notFound.home']}
        </Link>
        <Link
          href="/cv"
          className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-sm font-medium hover:border-[var(--accent)]"
        >
          {ES_MESSAGES['desktop.openResumeCta']}
        </Link>
      </div>
    </main>
  );
}
