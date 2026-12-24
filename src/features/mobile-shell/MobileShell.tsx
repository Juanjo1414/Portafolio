'use client';

/**
 * Shell móvil principal de JuanjoOS (`MobileShell`).
 *
 * Se muestra en pantallas menores a 768 px en lugar del escritorio con ventanas
 * flotantes. Ofrece una experiencia familiar tipo teléfono:
 * - Cabecera con fecha local, cambio de tema y botón de Ayuda («?») siempre visible.
 * - Tarjeta de perfil leída desde `content/` con acceso directo a la hoja de vida.
 * - Cuadrícula de apps registradas con nombre siempre visible (un solo toque).
 * - Dock inferior fijo con las 4 apps principales (`getDockApps()`).
 * - Apps abiertas a pantalla completa integradas con `window.history` para que
 *   el botón atrás del navegador regrese limpiamente al inicio móvil.
 */

import { FileText, HelpCircle, Moon, Sun } from 'lucide-react';
import Image from 'next/image';
import { type ReactNode, useCallback, useEffect, useRef } from 'react';
import {
  type AppDefinition,
  getAppById,
  getDesktopApps,
  getDockApps,
  toWindowAppSpec,
} from '@/config/apps';
import { SITE_CONFIG } from '@/config/site';
import { resolveLocalized } from '@/core/content/selectors';
import type { AppId, WindowState } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { AppIcon } from '@/shared/ui/AppIcon';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSessionStore } from '@/stores/session-store';
import { useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { MobileAppView } from './MobileAppView';

const BADGE_STYLES: Record<AppDefinition['badgeAccent'], string> = {
  cyan: 'bg-sky-500/15 text-sky-400 border-sky-400/25',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/25',
  indigo: 'bg-indigo-500/15 text-indigo-400 border-indigo-400/25',
  amber: 'bg-amber-500/15 text-amber-400 border-amber-400/25',
  rose: 'bg-rose-500/15 text-rose-400 border-rose-400/25',
  slate: 'bg-slate-500/15 text-[var(--text-secondary)] border-[var(--border-subtle)]',
};

/**
 * Formatea la fecha actual en español o inglés según el idioma activo.
 *
 * @param locale  Código de idioma (`es` o `en`).
 * @returns Fecha corta legible (ej. `mié, 23 dic`).
 */
function formatMobileDate(locale: string): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date());
}

/**
 * Selecciona la ventana que debe mostrarse a pantalla completa en móvil.
 *
 * @param windows    Lista de ventanas abiertas en el store.
 * @param focusedId  Identificador de la ventana con foco actual.
 * @returns Ventana activa o `null` si el usuario está en la pantalla de inicio móvil.
 */
function resolveActiveMobileWindow(
  windows: WindowState[],
  focusedId: string | null,
): WindowState | null {
  if (windows.length === 0) {
    return null;
  }
  const focused = focusedId ? windows.find((win) => win.id === focusedId) : undefined;
  return focused ?? windows[windows.length - 1] ?? null;
}

/**
 * Interfaz móvil de JuanjoOS con pantalla de inicio, dock y apps a pantalla completa.
 *
 * @returns Pantalla principal móvil o la vista a pantalla completa de la app abierta.
 */
export function MobileShell(): ReactNode {
  const { locale, t } = useT();
  const { profile } = usePortfolioContent();
  const windows = useWindowStore((s) => s.windows);
  const focusedId = useWindowStore((s) => s.focusedId);
  const openApp = useWindowStore((s) => s.openApp);
  const resetDesktop = useWindowStore((s) => s.resetDesktop);
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const markWelcomeSeen = useSessionStore((s) => s.markWelcomeSeen);

  const activeWindow = resolveActiveMobileWindow(windows, focusedId);
  const pushedHistoryRef = useRef(false);
  const activeWindowRef = useRef(activeWindow);

  useEffect(() => {
    activeWindowRef.current = activeWindow;
  }, [activeWindow]);

  // Empuja una entrada en `history` al abrir la primera app para soportar el botón atrás.
  useEffect(() => {
    if (!activeWindow || pushedHistoryRef.current) {
      return;
    }
    try {
      const currentState =
        window.history.state && typeof window.history.state === 'object'
          ? (window.history.state as Record<string, unknown>)
          : {};
      window.history.pushState(
        { ...currentState, juanjoMobileApp: activeWindow.appId },
        '',
        window.location.href,
      );
      pushedHistoryRef.current = true;
    } catch {
      // Algunos entornos restringidos no permiten manipular el historial; la app sigue funcionando.
    }
  }, [activeWindow]);

  // Cuando el usuario presiona el botón atrás del navegador, cerramos la app y volvemos al inicio.
  useEffect(() => {
    const handlePopState = (): void => {
      if (pushedHistoryRef.current || activeWindowRef.current !== null) {
        pushedHistoryRef.current = false;
        resetDesktop();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [resetDesktop]);

  const handleOpenApp = useCallback(
    (appId: AppId): void => {
      const app = getAppById(appId);
      if (!app) return;
      markWelcomeSeen();
      openApp(toWindowAppSpec(app, locale), { maximized: true });
    },
    [locale, markWelcomeSeen, openApp],
  );

  const handleBackHome = useCallback((): void => {
    const shouldPopHistory = pushedHistoryRef.current;
    pushedHistoryRef.current = false;
    resetDesktop();

    if (shouldPopHistory) {
      try {
        window.history.back();
      } catch {
        // Ignoramos errores si el historial no permite retroceder en este entorno.
      }
    }
  }, [resetDesktop]);

  const desktopApps = getDesktopApps();
  const dockApps = getDockApps();
  const isLight = theme === 'light';
  const toggleTheme = (): void => {
    setTheme(isLight ? 'dark' : 'light');
    window.dispatchEvent(new CustomEvent('juanjo-os:achievement', { detail: 'theme-changed' }));
  };
  const toggleLocale = (): void => setLocale(locale === 'es' ? 'en' : 'es');
  const dateLabel = formatMobileDate(locale);
  const isSvgPhoto = profile.photo.toLowerCase().endsWith('.svg');

  if (activeWindow) {
    return (
      <MobileAppView
        win={activeWindow}
        onBackHome={handleBackHome}
        onOpenHelp={() => handleOpenApp('help')}
      />
    );
  }

  return (
    <div
      data-testid="mobile-shell"
      className="relative flex h-dvh w-full flex-col overflow-hidden bg-[var(--surface-bg)] text-[var(--text-primary)]"
      style={{
        backgroundImage:
          'linear-gradient(to right, var(--surface-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--surface-grid) 1px, transparent 1px)',
        backgroundSize: '36px 36px',
      }}
    >
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 backdrop-blur-md">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
          <span className="truncate font-mono text-xs font-semibold text-[var(--text-primary)]">
            {SITE_CONFIG.osName}
          </span>
          <span aria-hidden="true" className="text-xs text-[var(--text-muted)]">
            ·
          </span>
          <span
            aria-label={`${t('mobile.dateLabel')}: ${dateLabel}`}
            className="truncate text-xs text-[var(--text-secondary)] capitalize"
          >
            {dateLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            title={t('taskbar.langToggle')}
            aria-label={`${locale.toUpperCase()} — ${t('taskbar.langToggle')}`}
            data-testid="mobile-lang-toggle"
            onClick={toggleLocale}
            className="flex h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 font-mono text-xs font-semibold text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent)]"
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            title={t('taskbar.helpShortcut')}
            aria-label={t('mobile.helpAria')}
            data-testid="mobile-help-button"
            onClick={() => handleOpenApp('help')}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent)]"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            title={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
            aria-label={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
            onClick={toggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent)]"
          >
            {isLight ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main
        aria-label={t('mobile.regionLabel')}
        className="relative z-10 flex min-h-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto px-4 pt-2 pb-[calc(6rem+env(safe-area-inset-bottom))]"
      >
        <section
          aria-labelledby="mobile-profile-heading"
          className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-window)] p-5 shadow-[var(--shadow-window)] backdrop-blur-xl"
        >
          <div className="flex items-center gap-3.5">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)]">
              <Image
                src={profile.photo}
                alt={profile.fullName}
                fill
                sizes="56px"
                unoptimized={isSvgPhoto}
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h1
                id="mobile-profile-heading"
                className="text-base leading-snug font-semibold tracking-tight text-[var(--text-primary)]"
              >
                {profile.fullName}
              </h1>
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                {resolveLocalized(profile.headline, locale)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleOpenApp('resume')}
            data-testid="mobile-resume-cta"
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('mobile.viewResume')}</span>
          </button>
        </section>

        <section aria-labelledby="mobile-apps-heading" className="flex flex-col gap-3">
          <h2
            id="mobile-apps-heading"
            className="px-1 font-mono text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
          >
            {t('mobile.appsHeading')}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {desktopApps.map((app) => (
              <button
                key={app.id}
                type="button"
                data-testid={`mobile-app-tile-${app.id}`}
                onClick={() => handleOpenApp(app.id)}
                className="flex min-h-24 flex-col items-start justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3.5 text-left backdrop-blur-md transition-colors hover:border-[var(--accent)] active:scale-[0.98]"
              >
                <span
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl border',
                    BADGE_STYLES[app.badgeAccent],
                  )}
                >
                  <AppIcon name={app.icon} className="h-5 w-5" />
                </span>

                <span className="w-full min-w-0">
                  <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                    {t(app.titleKey)}
                  </span>
                  <span className="block truncate text-xs text-[var(--text-muted)]">
                    {t(app.shortKey)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <nav
        aria-label={t('mobile.dockLabel')}
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--surface-taskbar)] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1.5">
          {dockApps.map((app) => (
            <button
              key={app.id}
              type="button"
              data-testid={`mobile-dock-${app.id}`}
              aria-label={t(app.titleKey)}
              onClick={() => handleOpenApp(app.id)}
              className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              <AppIcon name={app.icon} className="h-5 w-5 text-[var(--accent)]" />
              <span className="w-full truncate text-center text-[11px] font-medium">
                {t(app.titleKey)}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
