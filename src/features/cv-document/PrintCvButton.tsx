'use client';

/**
 * Botón cliente mínimo para imprimir o guardar como PDF el documento `/cv`.
 */

import { Printer } from 'lucide-react';
import type { ReactNode } from 'react';

/** Propiedades de `PrintCvButton`. */
export interface PrintCvButtonProps {
  /** Texto visible del botón según el idioma activo. */
  label: string;
}

/**
 * Ejecuta `window.print()` para imprimir la hoja de vida con estilos `@media print`.
 *
 * @param props  Etiqueta traducida del botón.
 * @returns Botón accesible que dispara la impresión del navegador.
 */
export function PrintCvButton({ label }: PrintCvButtonProps): ReactNode {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
    >
      <Printer className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
