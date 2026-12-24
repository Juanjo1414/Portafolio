'use client';

/**
 * Ícono de acceso directo en el escritorio (`DesktopIcon`).
 *
 * Cumple las reglas de usabilidad de `AGENTS.md` (sección 7):
 * - Abre la app con **un solo clic** (nunca doble clic).
 * - Muestra **siempre** el nombre visible junto al ícono.
 * - Mantiene objetivos táctiles y de clic cómodos (≥ 44×44 px) con foco claro.
 */

import type { ReactNode } from 'react';
import type { AppDefinition } from '@/config/apps';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { AppIcon } from '@/shared/ui/AppIcon';

const BADGE_STYLES: Record<AppDefinition['badgeAccent'], string> = {
  cyan: 'bg-sky-500/15 text-sky-400 border-sky-400/25',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/25',
  indigo: 'bg-indigo-500/15 text-indigo-400 border-indigo-400/25',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-400/25',
  rose: 'bg-rose-500/15 text-rose-400 border-rose-400/25',
  slate: 'bg-slate-500/15 text-[var(--text-secondary)] border-[var(--border-subtle)]',
};

/** Propiedades recibidas por `DesktopIcon`. */
export interface DesktopIconProps {
  /** Definición registrada de la app que abre este ícono. */
  app: AppDefinition;
  /** Indica si la app tiene actualmente una ventana abierta. */
  isOpen: boolean;
  /** Acción al hacer clic o pulsar Enter/Espacio. */
  onOpen: () => void;
}

/**
 * Botón de acceso directo en el escritorio con etiqueta visible permanente.
 *
 * @param props  Definición de la app, estado abierto y callback de apertura.
 * @returns Botón accesible de un solo clic.
 */
export function DesktopIcon({ app, isOpen, onOpen }: DesktopIconProps): ReactNode {
  const { t } = useT();
  const label = t(app.titleKey);
  const subtitle = t(app.shortKey);

  return (
    <button
      type="button"
      onClick={onOpen}
      data-testid={`desktop-icon-${app.id}`}
      className={cn(
        'group flex min-h-14 w-44 items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-[border-color,box-shadow,transform]',
        'border-[var(--border-subtle)] bg-[var(--surface-elevated)] backdrop-blur-md',
        'hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-lg',
      )}
    >
      <span
        className={cn(
          'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform group-hover:scale-105',
          BADGE_STYLES[app.badgeAccent],
        )}
      >
        <AppIcon name={app.icon} className="h-5 w-5" />
        {isOpen && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-2 ring-[var(--surface-bg)]"
          />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
          {label}
        </span>
        <span className="block truncate text-xs text-[var(--text-muted)]">{subtitle}</span>
      </span>
    </button>
  );
}
