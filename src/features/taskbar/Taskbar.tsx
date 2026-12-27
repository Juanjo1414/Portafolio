'use client';

/**
 * Barra de tareas inferior fija de JuanjoOS (`Taskbar`).
 *
 * Cumple las reglas de usabilidad de `AGENTS.md` (sección 7):
 * - Botón «Inicio» que despliega el menú de inicio con buscador (`Ctrl + K`).
 * - Muestra ícono **y nombre visible** de cada ventana abierta (también si está minimizada).
 * - Mantiene siempre a la vista el botón «Hoja de vida» y el botón de ayuda «?».
 * - Permite alternar el tema (claro/oscuro) en un clic y muestra un reloj discreto.
 */

import { FileText, HelpCircle, LayoutGrid, Moon, Sun } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { getAppById, getPinnedApps, toWindowAppSpec } from '@/config/apps';
import type { AppId } from '@/core/window-manager/types';
import { useHotkeys } from '@/shared/hooks/useHotkeys';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { AppTile } from '@/shared/ui/AppTile';
import { useSessionStore } from '@/stores/session-store';
import { useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { useUnlockAchievement } from '@/stores/useUnlockAchievement';
import { buildDockEntries } from './dock-entries';

const DOCK_BUTTON_STYLE =
  'relative flex min-h-16 min-w-16 max-w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 transition-colors hover:bg-[var(--surface-hover)]';
const DOCK_LABEL_STYLE = 'max-w-full truncate text-center text-[11px] text-[var(--text-primary)]';
const TRAY_BUTTON_STYLE =
  'flex h-11 min-w-11 items-center justify-center rounded-2xl text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)]';

/**
 * Formatea la hora local actual en formato corto `HH:mm`.
 *
 * @param date  Fecha a formatear.
 * @returns Hora legible para la bandeja del sistema.
 */
function formatClock(date: Date): string {
  return new Intl.DateTimeFormat('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Barra de tareas de JuanjoOS, con forma de dock centrado.
 *
 * @returns Barra inferior accesible con menú de inicio, ventanas abiertas y bandeja.
 */
export function Taskbar(): ReactNode {
  const { locale, t } = useT();
  const unlockAchievement = useUnlockAchievement();
  const windows = useWindowStore((s) => s.windows);
  const focusedId = useWindowStore((s) => s.focusedId);
  const openApp = useWindowStore((s) => s.openApp);
  const toggleFromTaskbar = useWindowStore((s) => s.toggleFromTaskbar);
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const startMenuOpen = useSessionStore((s) => s.startMenuOpen);
  const toggleStartMenu = useSessionStore((s) => s.toggleStartMenu);
  const setStartMenuOpen = useSessionStore((s) => s.setStartMenuOpen);
  const markWelcomeSeen = useSessionStore((s) => s.markWelcomeSeen);

  const [clockText, setClockText] = useState<string>('');

  useEffect(() => {
    const update = (): void => setClockText(formatClock(new Date()));
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useHotkeys([
    {
      key: 'k',
      ctrlOrMeta: true,
      allowInInput: true,
      handler: toggleStartMenu,
    },
  ]);

  const handleOpenApp = (appId: AppId): void => {
    const app = getAppById(appId);
    if (!app) return;
    setStartMenuOpen(false);
    markWelcomeSeen();
    openApp(toWindowAppSpec(app, locale));
  };

  const isLight = theme === 'light';
  const toggleTheme = (): void => {
    setTheme(isLight ? 'dark' : 'light');
    unlockAchievement('theme-changed');
  };
  const toggleLocale = (): void => setLocale(locale === 'es' ? 'en' : 'es');

  const dockEntries = buildDockEntries(
    getPinnedApps().map((app) => app.id),
    windows,
  );

  return (
    <footer
      role="region"
      aria-label={t('taskbar.regionLabel')}
      className="dock-enter pointer-events-none fixed inset-x-0 bottom-2 z-30 flex h-[72px] justify-center px-2"
    >
      <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-taskbar)] px-2 shadow-[var(--shadow-window)] backdrop-blur-xl">
        <button
          type="button"
          aria-expanded={startMenuOpen}
          aria-controls="start-menu-panel"
          onClick={toggleStartMenu}
          className={cn(DOCK_BUTTON_STYLE, startMenuOpen && 'bg-[var(--surface-hover)]')}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)]">
            <LayoutGrid className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className={DOCK_LABEL_STYLE}>{t('taskbar.start')}</span>
        </button>

        <div
          role="group"
          aria-label={t('taskbar.openWindows')}
          className="flex min-w-0 items-center gap-1 overflow-x-auto"
        >
          {dockEntries.map((entry) => {
            const app = getAppById(entry.appId);
            if (!app) return null;
            const win = entry.kind === 'window' ? entry.window : null;
            const isActive = win !== null && focusedId === win.id && win.status !== 'minimized';

            return (
              <button
                key={win?.id ?? app.id}
                type="button"
                data-testid={win ? `taskbar-window-${app.id}` : `dock-launcher-${app.id}`}
                aria-pressed={win ? isActive : undefined}
                onClick={() => (win ? toggleFromTaskbar(win.id) : handleOpenApp(app.id))}
                className={cn(DOCK_BUTTON_STYLE, isActive && 'bg-[var(--surface-hover)]')}
              >
                <AppTile
                  icon={app.icon}
                  color={app.badgeAccent}
                  size="sm"
                  className={cn(win?.status === 'minimized' && 'opacity-60')}
                />
                <span className={DOCK_LABEL_STYLE}>{t(app.titleKey)}</span>
                {win && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute bottom-0 h-1 rounded-full bg-[var(--accent)]',
                      isActive ? 'w-5' : 'w-1.5',
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1 border-l border-[var(--border-subtle)] pl-2">
          <button
            type="button"
            onClick={() => handleOpenApp('resume')}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('taskbar.resumeShortcut')}</span>
          </button>

          <button
            type="button"
            title={t('taskbar.helpShortcut')}
            aria-label={t('taskbar.helpShortcut')}
            onClick={() => handleOpenApp('help')}
            className={TRAY_BUTTON_STYLE}
          >
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            title={t('taskbar.langToggle')}
            aria-label={`${locale.toUpperCase()} — ${t('taskbar.langToggle')}`}
            data-testid="taskbar-lang-toggle"
            onClick={toggleLocale}
            className={cn(TRAY_BUTTON_STYLE, 'hidden text-xs font-semibold sm:flex')}
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            title={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
            aria-label={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
            onClick={toggleTheme}
            className={TRAY_BUTTON_STYLE}
          >
            {isLight ? (
              <Moon className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Sun className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          {clockText && (
            <time
              aria-label={`${t('taskbar.currentTime')} ${clockText}`}
              className="hidden min-w-12 pr-2 text-right text-sm font-medium text-[var(--text-primary)] tabular-nums md:block"
            >
              {clockText}
            </time>
          )}
        </div>
      </div>
    </footer>
  );
}
