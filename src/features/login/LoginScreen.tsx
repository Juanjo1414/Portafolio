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
import { useT } from '@/shared/i18n/useT';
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
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[var(--surface-bg)] px-6 py-10"
    >
      <div className="desktop-blueprint-grid pointer-events-none absolute inset-0 opacity-75" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 20%, var(--accent-soft), transparent 46%), radial-gradient(circle at 75% 80%, rgba(16, 185, 129, 0.10), transparent 48%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6 text-center">
        {timeText && (
          <div className="space-y-1">
            <p className="font-mono text-5xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              {timeText}
            </p>
            <p className="text-sm text-[var(--text-muted)] capitalize">{dateText}</p>
          </div>
        )}

        <section className="flex w-full flex-col items-center gap-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-window)] p-7 shadow-[var(--shadow-window)] backdrop-blur-xl">
          <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-[var(--accent)] bg-[var(--surface-bg)] shadow-lg">
            <Image
              src={profile.photo}
              alt={profile.fullName}
              width={96}
              height={96}
              unoptimized={isSvg}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {profile.fullName}
            </h1>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {resolveLocalized(profile.headline, locale)}
            </p>
          </div>

          <div className="mt-1 flex w-full flex-col gap-2.5">
            <button
              type="button"
              onClick={onEnter}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              <span>{t('login.enter')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="login-recruiter-btn"
              onClick={onEnterRecruiterMode}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <FileText className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('login.recruiterCta')}</span>
            </button>
          </div>

          <p className="text-xs text-[var(--text-muted)]">{t('login.noPasswordNote')}</p>
        </section>
      </div>
    </main>
  );
}
