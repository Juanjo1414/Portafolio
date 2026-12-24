'use client';

/**
 * Aplicación "Sobre mí" (`src/features/apps/about/`).
 *
 * Presenta el perfil personal, disponibilidad, resumen, áreas de enfoque con su
 * stack, idiomas y accesos directos para abrir Proyectos, Hoja de vida y Contacto.
 * Todos los datos provienen exclusivamente de `usePortfolioContent()` (`content/profile.json`).
 */

import { FileText, FolderKanban, Globe, Mail, MapPin } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { resolveLocalized } from '@/core/content/selectors';
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useWindowStore } from '@/stores/window-store';
import { ValleyScene } from '@/shared/ui/valley/ValleyScene';
import { cn } from '@/shared/lib/cn';

/**
 * Vista principal de la aplicación Sobre mí.
 *
 * @returns Perfil completo, áreas de enfoque y botones de navegación hacia otras apps.
 */
export default function AboutApp(): ReactNode {
  const { locale, t } = useT();
  const { profile } = usePortfolioContent();
  const openApp = useWindowStore((s) => s.openApp);

  const handleOpenApp = (appId: AppId): void => {
    const app = getAppById(appId);
    if (!app) return;
    openApp(toWindowAppSpec(app, locale));
  };

  const isSvgPhoto = profile.photo.toLowerCase().endsWith('.svg');

  return (
    <div className="h-full overflow-x-hidden overflow-y-auto">
      <div className="relative h-28">
        <ValleyScene />
      </div>

      <header className="relative px-5 sm:px-6">
        <Image
          src={profile.photo}
          alt={profile.fullName}
          width={88}
          height={88}
          unoptimized={isSvgPhoto}
          className="-mt-11 h-22 w-22 rounded-full object-cover ring-4 ring-[var(--surface-window)]"
        />
        <div className="mt-3 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {profile.fullName}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <span
                aria-hidden="true"
                className={cn(
                  'h-2 w-2 rounded-full',
                  profile.availability.open ? 'bg-emerald-500' : 'bg-amber-500',
                )}
              />
              {profile.availability.open ? t('about.available') : t('about.unavailable')}
            </span>
          </div>
          <p className="text-sm font-medium text-balance text-[var(--accent)]">
            {resolveLocalized(profile.headline, locale)}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{profile.location}</span>
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-6 p-5 sm:p-6">
        <section className="space-y-3">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {resolveLocalized(profile.summary, locale)}
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleOpenApp('projects')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              <FolderKanban className="h-4 w-4" aria-hidden="true" />
              <span>{t('about.ctaProjects')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenApp('resume')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <FileText className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('about.ctaResume')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenApp('contact')}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('about.ctaContact')}</span>
            </button>
          </div>
        </section>

        {profile.focusAreas.length > 0 && (
          <section aria-labelledby="about-focus-heading">
            <h3
              id="about-focus-heading"
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              {t('about.focusHeading')}
            </h3>
            <ul className="divide-y divide-[var(--border-subtle)]">
              {profile.focusAreas.map((area) => (
                <li key={area.id} className="space-y-1.5 py-3">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                    {resolveLocalized(area.title, locale)}
                  </h4>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--text-secondary)]">
                    {resolveLocalized(area.description, locale)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{area.stack.join(', ')}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="about-languages-heading" className="space-y-2.5">
          <h3
            id="about-languages-heading"
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('about.languagesHeading')}</span>
          </h3>
          <ul className="flex flex-wrap gap-2">
            {profile.languages.map((lang) => (
              <li
                key={lang.name.es}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
              >
                <strong className="font-semibold text-[var(--text-primary)]">
                  {resolveLocalized(lang.name, locale)}:
                </strong>{' '}
                {resolveLocalized(lang.level, locale)}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
