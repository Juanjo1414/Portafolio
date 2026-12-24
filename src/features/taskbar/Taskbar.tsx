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
import { getAppById, toWindowAppSpec } from '@/config/apps';
import type { AppId } from '@/core/window-manager/types';
import { useHotkeys } from '@/shared/hooks/useHotkeys';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { AppIcon } from '@/shared/ui/AppIcon';
import { useSessionStore } from '@/stores/session-store';
import { useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';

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
 * Barra de tareas flotante de JuanjoOS.
 *
 * @returns Barra inferior accesible con menú de inicio, ventanas abiertas y bandeja.
 */
export function Taskbar(): ReactNode {
  const { locale, t } = useT();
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
    window.dispatchEvent(new CustomEvent('juanjo-os:achievement', { detail: 'theme-changed' }));
  };
  const toggleLocale = (): void => setLocale(locale === 'es' ? 'en' : 'es');

  return (
    <footer
      role="region"
      aria-label={t('taskbar.regionLabel')}
      className="fixed right-0 bottom-0 left-0 z-30 flex h-[68px] items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-taskbar)] px-3 backdrop-blur-xl sm:px-4"
    >
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-expanded={startMenuOpen}
          aria-controls="start-menu-panel"
          onClick={toggleStartMenu}
          className={cn(
            'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors',
            startMenuOpen
              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--accent)]',
          )}
        >
          <LayoutGrid className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>{t('taskbar.start')}</span>
        </button>
      </div>

      <div
        role="group"
        aria-label="Ventanas abiertas"
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-1"
      >
        {windows.map((win) => {
          const app = getAppById(win.appId);
          const isActive = focusedId === win.id && win.status !== 'minimized';
          const isMinimized = win.status === 'minimized';

          return (
            <button
              key={win.id}
              type="button"
              data-testid={`taskbar-window-${win.appId}`}
              aria-pressed={isActive}
              onClick={() => toggleFromTaskbar(win.id)}
              className={cn(
                'inline-flex min-h-11 max-w-48 shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-sm transition-colors',
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                isMinimized && 'opacity-75',
              )}
            >
              {app && <AppIcon name={app.icon} className="h-4 w-4 shrink-0 text-[var(--accent)]" />}
              <span className="truncate">{win.title}</span>
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => handleOpenApp('resume')}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90 sm:text-sm"
        >
          <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('taskbar.resumeShortcut')}</span>
        </button>

        <button
          type="button"
          title={t('taskbar.helpShortcut')}
          aria-label={t('taskbar.helpShortcut')}
          onClick={() => handleOpenApp('help')}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          title={t('taskbar.langToggle')}
          aria-label={`${locale.toUpperCase()} — ${t('taskbar.langToggle')}`}
          data-testid="taskbar-lang-toggle"
          onClick={toggleLocale}
          className="hidden h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 font-mono text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] sm:flex"
        >
          {locale.toUpperCase()}
        </button>

        <button
          type="button"
          title={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
          aria-label={isLight ? t('taskbar.themeToggleLight') : t('taskbar.themeToggleDark')}
          onClick={toggleTheme}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          {isLight ? (
            <Moon className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        {clockText && (
          <time
            aria-label={`Hora actual ${clockText}`}
            className="hidden min-w-12 text-right font-mono text-xs font-medium text-[var(--text-secondary)] sm:block"
          >
            {clockText}
          </time>
        )}
      </div>
    </footer>
  );
}
