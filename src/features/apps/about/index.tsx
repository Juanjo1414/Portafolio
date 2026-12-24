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
    <div className="flex h-full flex-col gap-6 overflow-x-hidden overflow-y-auto p-5 sm:p-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 sm:flex-row sm:items-center">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-active)] bg-[var(--surface-bg)]">
          <Image
            src={profile.photo}
            alt={profile.fullName}
            width={80}
            height={80}
            unoptimized={isSvgPhoto}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {profile.fullName}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-active)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
              <span
                aria-hidden="true"
                className={
                  profile.availability.open
                    ? 'h-1.5 w-1.5 rounded-full bg-emerald-400'
                    : 'h-1.5 w-1.5 rounded-full bg-amber-400'
                }
              />
              {profile.availability.open ? t('about.available') : t('about.unavailable')}
            </span>
          </div>

          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {resolveLocalized(profile.headline, locale)}
          </p>

          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>{profile.location}</span>
          </p>
        </div>
      </section>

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
        <section aria-labelledby="about-focus-heading" className="space-y-3">
          <h3
            id="about-focus-heading"
            className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
          >
            {t('about.focusHeading')}
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {profile.focusAreas.map((area) => (
              <article
                key={area.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
              >
                <div className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                    {resolveLocalized(area.title, locale)}
                  </h4>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {resolveLocalized(area.description, locale)}
                  </p>
                </div>

                <ul className="flex flex-wrap gap-1.5">
                  {area.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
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
              {lang.level}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
