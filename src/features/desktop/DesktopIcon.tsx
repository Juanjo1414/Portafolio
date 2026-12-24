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
import { AppTile } from '@/shared/ui/AppTile';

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

  return (
    <button
      type="button"
      onClick={onOpen}
      title={t(app.shortKey)}
      data-testid={`desktop-icon-${app.id}`}
      className="group relative flex w-24 flex-col items-center gap-1.5 rounded-2xl px-1 py-2 transition-colors hover:bg-[var(--surface-hover)]"
    >
      <AppTile
        icon={app.icon}
        color={app.badgeAccent}
        className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
      />
      <span className="desktop-label text-center text-xs leading-tight font-medium">
        {t(app.titleKey)}
      </span>
      {isOpen && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-4 h-2.5 w-2.5 rounded-full bg-white shadow"
        />
      )}
    </button>
  );
}
