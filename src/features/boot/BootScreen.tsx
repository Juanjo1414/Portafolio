'use client';

/**
 * Pantalla de arranque breve de JuanjoOS (`BootScreen.tsx`).
 *
 * Muestra la marca propia del sistema operativo y una barra de progreso suave
 * de ~1.4 segundos con lenguaje cotidiano («Preparando el portafolio…»).
 * Siempre incluye botón «Saltar» y termina al instante si el usuario prefiere
 * reducir movimiento (`prefers-reduced-motion`).
 */

import { type ReactNode, useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { useT } from '@/shared/i18n/useT';

/** Propiedades recibidas por `BootScreen`. */
export interface BootScreenProps {
  /** Callback invocado cuando termina el arranque o el usuario pulsa «Saltar». */
  onComplete: () => void;
  /** Duración total del arranque en ms (por defecto `1400`). */
  durationMs?: number;
}

/**
 * Pantalla de arranque inicial de JuanjoOS.
 *
 * @param props  Callback de finalización y duración opcional.
 * @returns Vista de arranque accesible y saltable.
 */
export function BootScreen({ onComplete, durationMs = 1400 }: BootScreenProps): ReactNode {
  const { t } = useT();
  const prefersReduced = useReducedMotion();
  const [progress, setProgress] = useState(prefersReduced ? 100 : 12);

  useEffect(() => {
    if (prefersReduced) {
      // Se agenda en un micro-timer para evitar transiciones síncronas durante el efecto.
      const immediateTimer = window.setTimeout(() => onComplete(), 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const start = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(pct);
      if (elapsed >= durationMs) {
        window.clearInterval(interval);
        onComplete();
      }
    }, 60);

    return () => window.clearInterval(interval);
  }, [durationMs, onComplete, prefersReduced]);

  return (
    <main
      aria-label={t('boot.status')}
      data-testid="boot-screen"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[var(--surface-bg)] px-6 text-center"
    >
      <div className="desktop-blueprint-grid pointer-events-none absolute inset-0 opacity-70" />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[var(--border-active)] bg-[var(--accent-soft)] shadow-2xl">
          <span className="font-mono text-2xl font-bold tracking-tight text-[var(--accent)]">
            JJ
          </span>
        </div>

        <div className="space-y-1">
          <h1 className="font-mono text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {SITE_CONFIG.osName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('boot.status')}</p>
        </div>

        <div
          role="progressbar"
          aria-label={t('boot.status')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="h-2 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)]"
        >
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-5 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          {t('boot.skip')}
        </button>
      </div>
    </main>
  );
}
