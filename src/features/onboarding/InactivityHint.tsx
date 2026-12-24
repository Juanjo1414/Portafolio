'use client';

/**
 * Pista suave por inactividad en el escritorio (`InactivityHint.tsx`).
 *
 * Si la persona ya cerró la Bienvenida pero lleva unos segundos sin abrir
 * ninguna ventana, muestra una burbuja discreta invitándola a abrir «Sobre mí».
 * Se muestra como máximo una vez por sesión para no resultar molesta.
 */

import { Sparkles, X } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { useT } from '@/shared/i18n/useT';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';

/** Propiedades opcionales de `InactivityHint`. */
export interface InactivityHintProps {
  /** Tiempo de espera sin abrir ventanas antes de mostrar la pista (por defecto `10000` ms). */
  delayMs?: number;
}

/**
 * Burbuja discreta de sugerencia junto a los íconos del escritorio.
 *
 * @param props  Retardo opcional en milisegundos (útil para pruebas).
 * @returns Sugerencia descartable o `null` si no aplica mostrarla.
 */
export function InactivityHint({ delayMs = 10_000 }: InactivityHintProps): ReactNode {
  const { locale, t } = useT();
  const welcomeSeen = useSessionStore((s) => s.welcomeSeen);
  const tourActive = useSessionStore((s) => s.tourActive);
  const inactivityHintShown = useSessionStore((s) => s.inactivityHintShown);
  const markInactivityHintShown = useSessionStore((s) => s.markInactivityHintShown);
  const openWindowsCount = useWindowStore((s) => s.windows.length);
  const openApp = useWindowStore((s) => s.openApp);

  const [visible, setVisible] = useState(false);

  const eligible = welcomeSeen && !tourActive && !inactivityHintShown && openWindowsCount === 0;

  useEffect(() => {
    if (!eligible) {
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs, eligible]);

  if (!visible || !eligible) {
    return null;
  }

  const handleOpenAbout = (): void => {
    const about = getAppById('about');
    if (about) {
      openApp(toWindowAppSpec(about, locale));
    }
    setVisible(false);
    markInactivityHintShown();
  };

  const handleDismiss = (): void => {
    setVisible(false);
    markInactivityHintShown();
  };

  return (
    <div
      role="status"
      data-testid="inactivity-hint"
      className="inline-flex w-fit items-center gap-2 rounded-2xl border border-[var(--border-active)] bg-[var(--surface-window)] px-3 py-2 text-xs text-[var(--text-primary)] shadow-lg backdrop-blur-md"
    >
      <button
        type="button"
        onClick={handleOpenAbout}
        className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t('hint.inactivity')}</span>
      </button>
      <button
        type="button"
        aria-label={t('hint.dismiss')}
        onClick={handleDismiss}
        className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
