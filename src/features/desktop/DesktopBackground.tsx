'use client';

/**
 * Fondo de pantalla del escritorio (`DesktopBackground`).
 *
 * Traduce la preferencia de Configuración a una capa visual: el valle
 * (por defecto), una aurora con el color de acento o un color plano.
 */

import type { ReactNode } from 'react';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { ValleyScene } from '@/shared/ui/valley/ValleyScene';
import { useSettingsStore } from '@/stores/settings-store';

const AURORA_GRADIENT =
  'radial-gradient(ellipse at 18% 22%, var(--accent-soft), transparent 52%), radial-gradient(ellipse at 82% 28%, rgba(99, 102, 241, 0.18), transparent 48%), radial-gradient(ellipse at 65% 84%, rgba(16, 185, 129, 0.16), transparent 50%)';

/**
 * Renderiza el fondo elegido por la persona.
 *
 * @returns Capa decorativa (`aria-hidden="true"`) detrás del escritorio.
 */
export function DesktopBackground(): ReactNode {
  const { profile } = usePortfolioContent();
  const systemReduced = useReducedMotion();
  const manualReduced = useSettingsStore((s) => s.reducedMotion);
  const wallpaper = useSettingsStore((s) => s.wallpaper);

  return (
    <div
      aria-hidden="true"
      data-wallpaper={wallpaper}
      className="pointer-events-none absolute inset-0 bg-[var(--surface-bg)]"
      style={wallpaper === 'aurora' ? { backgroundImage: AURORA_GRADIENT } : undefined}
    >
      {wallpaper === 'valley' && (
        <ValleyScene animated={!systemReduced && !manualReduced} headline={profile.shortName} />
      )}
    </div>
  );
}
