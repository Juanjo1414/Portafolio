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
import { getAppById, getDesktopApps, getDockApps, toWindowAppSpec } from '@/config/apps';
import { resolveLocalized } from '@/core/content/selectors';
import type { AppId, WindowState } from '@/core/window-manager/types';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { useSessionStore } from '@/stores/session-store';
import { useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { useUnlockAchievement } from '@/stores/useUnlockAchievement';
import { MobileAppView } from './MobileAppView';
import { AppTile } from '@/shared/ui/AppTile';
import { ValleyScene } from '@/shared/ui/valley/ValleyScene';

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
  const unlockAchievement = useUnlockAchievement();
  const { profile } = usePortfolioContent();
  const prefersReduced = useReducedMotion();
  const manualReduced = useSettingsStore((state) => state.reducedMotion);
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
  // Como en un teléfono, lo que está en el dock no se repite en la cuadrícula.
  const gridApps = desktopApps.filter((app) => !app.showInDock);
  const isLight = theme === 'light';
  const toggleTheme = (): void => {
    setTheme(isLight ? 'dark' : 'light');
    unlockAchievement('theme-changed');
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
    >
      <ValleyScene animated={!prefersReduced && !manualReduced} headline={profile.shortName} />

      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <p
          aria-label={`${t('mobile.dateLabel')}: ${dateLabel}`}
          className="desktop-label min-w-0 truncate text-sm font-semibold first-letter:uppercase"
        >
          {dateLabel}
        </p>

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
              <p className="mt-0.5 line-clamp-3 text-xs leading-snug text-balance text-[var(--text-secondary)]">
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

        <section aria-labelledby="mobile-apps-heading">
          <h2 id="mobile-apps-heading" className="sr-only">
            {t('mobile.appsHeading')}
          </h2>

          <div className="grid grid-cols-4 gap-x-2 gap-y-4">
            {gridApps.map((app) => (
              <button
                key={app.id}
                type="button"
                data-testid={`mobile-app-tile-${app.id}`}
                onClick={() => handleOpenApp(app.id)}
                className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl py-1 active:scale-95"
              >
                <AppTile icon={app.icon} color={app.badgeAccent} size="lg" />
                <span className="desktop-label max-w-full text-center text-xs leading-tight font-medium">
                  {t(app.titleKey)}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <nav
        aria-label={t('mobile.dockLabel')}
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-taskbar)] p-2 backdrop-blur-xl"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {dockApps.map((app) => (
            <button
              key={app.id}
              type="button"
              data-testid={`mobile-dock-${app.id}`}
              onClick={() => handleOpenApp(app.id)}
              className="flex min-w-0 flex-col items-center gap-1 rounded-2xl py-1 active:scale-95"
            >
              <AppTile icon={app.icon} color={app.badgeAccent} />
              <span className="max-w-full truncate text-[11px] font-medium text-[var(--text-primary)]">
                {t(app.titleKey)}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
