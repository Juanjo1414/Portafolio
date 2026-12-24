'use client';

/**
 * Menú de inicio y buscador rápido de JuanjoOS (`StartMenu.tsx`).
 *
 * Ofrece en un solo panel:
 * - Buscador en vivo (`Ctrl + K`) respaldado por `searchPortfolio` (apps, proyectos y habilidades).
 * - Tarjeta de perfil con enlaces directos a «Descargar hoja de vida», «Modo reclutador»,
 *   GitHub y LinkedIn (`rel="noopener noreferrer"`).
 * - Cuadrícula de aplicaciones registradas (`APPS_REGISTRY`) de un solo clic.
 */

import {
  Briefcase,
  Code2,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { APPS_REGISTRY, getAppById, toWindowAppSpec } from '@/config/apps';
import { getCvPdfPath } from '@/core/content/selectors';
import { type SearchableApp, type SearchResult, searchPortfolio } from '@/core/search/search-index';
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { AppIcon } from '@/shared/ui/AppIcon';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';

/**
 * Panel flotante del menú de inicio conectado al store de sesión y ventanas.
 *
 * @returns Diálogo no modal del menú de inicio cuando `startMenuOpen` es `true`.
 */
export function StartMenu(): ReactNode {
  const { locale, t } = useT();
  const { profile, projects, skills } = usePortfolioContent();
  const open = useSessionStore((s) => s.startMenuOpen);
  const setStartMenuOpen = useSessionStore((s) => s.setStartMenuOpen);
  const setRecruiterMode = useSessionStore((s) => s.setRecruiterMode);
  const markWelcomeSeen = useSessionStore((s) => s.markWelcomeSeen);
  const openApp = useWindowStore((s) => s.openApp);

  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setStartMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setStartMenuOpen]);

  const searchableApps = useMemo<SearchableApp[]>(
    () =>
      APPS_REGISTRY.map((app) => ({
        id: app.id,
        title: t(app.titleKey),
        subtitle: t(app.shortKey),
        keywords: app.keywords,
      })),
    [t],
  );

  const results = useMemo<SearchResult[]>(
    () => searchPortfolio(query, { apps: searchableApps, projects, skills, locale }),
    [locale, projects, query, searchableApps, skills],
  );

  if (!open) {
    return null;
  }

  const closeMenu = (): void => {
    setQuery('');
    setStartMenuOpen(false);
  };

  const handleOpenApp = (
    appId: AppId,
    options?: { props?: Record<string, unknown>; maximized?: boolean },
  ): void => {
    const app = getAppById(appId);
    if (!app) return;
    markWelcomeSeen();
    openApp(toWindowAppSpec(app, locale), options);
    closeMenu();
  };

  const isSvg = profile.photo.toLowerCase().endsWith('.svg');
  const pdfHref = getCvPdfPath(profile, locale);
  const hasQuery = query.trim().length > 0;

  return (
    <>
      <div aria-hidden="true" onClick={closeMenu} className="fixed inset-0 z-30" />

      <section
        id="start-menu-panel"
        role="dialog"
        aria-modal="false"
        aria-label={t('startMenu.regionLabel')}
        data-testid="start-menu"
        className="fixed bottom-[76px] left-3 z-40 flex max-h-[min(560px,calc(100dvh-96px))] w-[min(420px,calc(100vw-24px))] flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-window)] shadow-[var(--shadow-window)] backdrop-blur-xl"
      >
        <div className="border-b border-[var(--border-subtle)] p-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={t('startMenu.searchLabel')}
              placeholder={t('startMenu.searchPlaceholder')}
              className="min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] py-2 pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {hasQuery ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                {t('startMenu.resultsHeading')}
              </p>

              {results.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-elevated)] p-4 text-center text-sm text-[var(--text-secondary)]">
                  {t('startMenu.noResults')}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {results.map((item) => {
                    const app = getAppById(item.appId);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleOpenApp(item.appId, { props: item.props })}
                          className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-left transition-colors hover:border-[var(--accent)]"
                        >
                          {app && (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                              <AppIcon name={app.icon} className="h-4 w-4" />
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                              {item.title}
                            </span>
                            <span className="block truncate text-xs text-[var(--text-muted)]">
                              {item.subtitle}
                            </span>
                          </span>
                          <span className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                            {t(`startMenu.kind.${item.kind}`)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[var(--accent)] bg-[var(--surface-bg)]">
                  <Image
                    src={profile.photo}
                    alt={profile.fullName}
                    width={48}
                    height={48}
                    unoptimized={isSvg}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {profile.fullName}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <MapPin className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                    <span className="truncate">{profile.location}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  {t('startMenu.appsHeading')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {APPS_REGISTRY.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => handleOpenApp(app.id)}
                      className="flex min-h-12 items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-left transition-colors hover:border-[var(--accent)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                        <AppIcon name={app.icon} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-[var(--text-primary)]">
                          {t(app.titleKey)}
                        </span>
                        <span className="block truncate text-[11px] text-[var(--text-muted)]">
                          {t(app.shortKey)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-titlebar)] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={pdfHref}
              download
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('startMenu.downloadCv')}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setRecruiterMode(true);
                window.dispatchEvent(
                  new CustomEvent('juanjo-os:achievement', { detail: 'recruiter-mode' }),
                );
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('startMenu.recruiterMode')}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('contact.githubLabel')}
              title={t('contact.githubLabel')}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('contact.linkedinLabel')}
              title={t('contact.linkedinLabel')}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
            </a>
            {profile.links.website && (
              <a
                href={profile.links.website}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('contact.websiteLabel')}
                title={t('contact.websiteLabel')}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </footer>
      </section>
    </>
  );
}
