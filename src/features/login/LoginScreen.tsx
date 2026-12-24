'use client';

/**
 * Pantalla de acceso como invitado (`LoginScreen.tsx`).
 *
 * Siguiendo las reglas de usabilidad de `docs/PLAN_IMPLEMENTACION.md` (sección 3.5):
 * - **Sin campo de contraseña** (un input vacío confunde a visitantes no técnicos).
 * - Muestra reloj, foto, nombre, titular, un botón grande «Entrar» (también con tecla Enter)
 *   y el botón directo «Ver hoja de vida (Modo reclutador)».
 */

import { ArrowRight, FileText } from 'lucide-react';
import Image from 'next/image';
import { type ReactNode, useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { resolveLocalized } from '@/core/content/selectors';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { useT } from '@/shared/i18n/useT';
import { ValleyScene } from '@/shared/ui/valley/ValleyScene';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';

/** Propiedades recibidas por `LoginScreen`. */
export interface LoginScreenProps {
  /** Acción al pulsar «Entrar» o presionar la tecla Enter. */
  onEnter: () => void;
  /** Acción al pulsar el botón de Modo reclutador (entra directo a la hoja de vida). */
  onEnterRecruiterMode: () => void;
}

/**
 * Pantalla de bienvenida/acceso de invitado de JuanjoOS.
 *
 * @param props  Callbacks para entrar al escritorio o ir directo al modo reclutador.
 * @returns Vista de acceso limpia sin campos de contraseña.
 */
export function LoginScreen({ onEnter, onEnterRecruiterMode }: LoginScreenProps): ReactNode {
  const { locale, t } = useT();
  const { profile } = usePortfolioContent();
  const prefersReduced = useReducedMotion();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const sync = (): void => setNow(new Date());
    sync();
    const timer = window.setInterval(sync, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
        event.preventDefault();
        onEnter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEnter]);

  const intlLocale = locale === 'en' ? 'en-US' : 'es-CO';
  const timeText = now
    ? new Intl.DateTimeFormat(intlLocale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now)
    : '';
  const dateText = now
    ? new Intl.DateTimeFormat(intlLocale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(now)
    : '';
  const isSvg = profile.photo.toLowerCase().endsWith('.svg');

  return (
    <main
      aria-label={SITE_CONFIG.osName}
      data-testid="login-screen"
      className="short:gap-2 relative flex min-h-dvh w-full flex-col items-center justify-between gap-8 overflow-hidden px-6 py-[4vh] text-center"
    >
      <ValleyScene animated={!prefersReduced} headline={timeText} headlineSize="clock" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_25rem_21rem_at_50%_74%,var(--surface-bg)_30%,transparent)]"
      />

      <div className="short:min-h-0 relative z-10 min-h-32">
        {timeText && (
          <>
            {/* La hora se ve gigante detrás de las montañas; aquí queda para lectores de pantalla. */}
            <p className="sr-only">{timeText}</p>
            <p className="desktop-label short:sr-only text-lg font-medium first-letter:uppercase">
              {dateText}
            </p>
          </>
        )}
      </div>

      <div className="short:max-w-xl short:gap-2.5 relative z-10 flex w-full max-w-sm flex-col items-center gap-4">
        <Image
          src={profile.photo}
          alt={profile.fullName}
          width={112}
          height={112}
          unoptimized={isSvg}
          className="short:h-16 short:w-16 h-28 w-28 rounded-full object-cover shadow-2xl ring-4 ring-white/20"
        />
        <div className="space-y-1">
          <h1 className="desktop-label text-2xl font-semibold tracking-tight">
            {profile.fullName}
          </h1>
          <p className="desktop-label text-sm text-balance">
            {resolveLocalized(profile.headline, locale)}
          </p>
        </div>

        <div className="short:flex-row short:gap-3 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex min-h-12 w-56 items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-base font-semibold text-[var(--accent-contrast)] shadow-xl transition-opacity hover:opacity-90"
          >
            <span>{t('login.enter')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="login-recruiter-btn"
            onClick={onEnterRecruiterMode}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-window)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
          >
            <FileText className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('login.recruiterCta')}</span>
          </button>
        </div>

        <p className="desktop-label text-xs">{t('login.noPasswordNote')}</p>
      </div>
    </main>
  );
}
