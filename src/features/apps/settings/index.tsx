'use client';

/**
 * Aplicación "Configuración" (`src/features/apps/settings/`).
 *
 * Permite personalizar el tema visual (oscuro, claro, sistema), el color de
 * acento, el fondo del escritorio (`valley`, `aurora`, `minimal`), la
 * reducción de animaciones y el idioma, además de repetir el recorrido guiado o
 * restablecer el escritorio. Todas las preferencias persisten automáticamente.
 */

import { Compass, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Locale } from '@/core/content/types';
import type { TranslationKey } from '@/shared/i18n/es';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { useSessionStore } from '@/stores/session-store';
import {
  type AccentColor,
  type ThemeMode,
  useSettingsStore,
  type WallpaperMode,
} from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';

const THEME_OPTIONS: ReadonlyArray<{
  value: ThemeMode;
  labelKey: 'settings.theme.dark' | 'settings.theme.light' | 'settings.theme.system';
}> = [
  { value: 'dark', labelKey: 'settings.theme.dark' },
  { value: 'light', labelKey: 'settings.theme.light' },
  { value: 'system', labelKey: 'settings.theme.system' },
];

const ACCENT_OPTIONS: ReadonlyArray<{
  value: AccentColor;
  labelKey: TranslationKey;
  swatch: string;
}> = [
  { value: 'cyan', labelKey: 'settings.accent.cyan', swatch: '#38bdf8' },
  { value: 'emerald', labelKey: 'settings.accent.emerald', swatch: '#10b981' },
  { value: 'indigo', labelKey: 'settings.accent.indigo', swatch: '#818cf8' },
  { value: 'amber', labelKey: 'settings.accent.amber', swatch: '#f59e0b' },
  { value: 'rose', labelKey: 'settings.accent.rose', swatch: '#fb7185' },
];

const WALLPAPER_OPTIONS: ReadonlyArray<{
  value: WallpaperMode;
  labelKey:
    'settings.wallpaper.valley' | 'settings.wallpaper.aurora' | 'settings.wallpaper.minimal';
}> = [
  { value: 'valley', labelKey: 'settings.wallpaper.valley' },
  { value: 'aurora', labelKey: 'settings.wallpaper.aurora' },
  { value: 'minimal', labelKey: 'settings.wallpaper.minimal' },
];

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

/**
 * Componente principal de la app Configuración.
 *
 * @returns Panel de personalización de apariencia, animaciones, idioma y acciones rápidas.
 */
export default function SettingsApp(): ReactNode {
  const { t } = useT();
  const theme = useSettingsStore((s) => s.theme);
  const accent = useSettingsStore((s) => s.accent);
  const wallpaper = useSettingsStore((s) => s.wallpaper);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const locale = useSettingsStore((s) => s.locale);

  const setTheme = useSettingsStore((s) => s.setTheme);
  const setAccent = useSettingsStore((s) => s.setAccent);
  const setWallpaper = useSettingsStore((s) => s.setWallpaper);
  const setReducedMotion = useSettingsStore((s) => s.setReducedMotion);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const startTour = useSessionStore((s) => s.startTour);
  const resetDesktop = useWindowStore((s) => s.resetDesktop);

  return (
    <div className="flex h-full flex-col gap-6 overflow-x-hidden overflow-y-auto p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          {t('settings.appearanceHeading')}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {t('settings.appearanceSubtitle')}
        </p>
      </div>

      <section aria-labelledby="settings-theme-heading" className="space-y-3">
        <h3 id="settings-theme-heading" className="text-sm font-medium text-[var(--text-primary)]">
          {t('settings.themeHeading')}
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((option) => {
            const active = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setTheme(option.value)}
                className={cn(
                  'min-h-11 rounded-xl border px-3 py-2 text-sm transition-colors',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                )}
              >
                {t(option.labelKey)}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="settings-accent-heading" className="space-y-3">
        <h3 id="settings-accent-heading" className="text-sm font-medium text-[var(--text-primary)]">
          {t('settings.accentHeading')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {ACCENT_OPTIONS.map((option) => {
            const active = accent === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setAccent(option.value)}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-colors',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: option.swatch }}
                />
                <span>{t(option.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="settings-wallpaper-heading" className="space-y-3">
        <h3
          id="settings-wallpaper-heading"
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          {t('settings.wallpaperHeading')}
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {WALLPAPER_OPTIONS.map((option) => {
            const active = wallpaper === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setWallpaper(option.value)}
                className={cn(
                  'min-h-11 rounded-xl border px-3 py-2 text-sm transition-colors',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                )}
              >
                {t(option.labelKey)}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="settings-motion-heading" className="space-y-3">
        <h3 id="settings-motion-heading" className="text-sm font-medium text-[var(--text-primary)]">
          {t('settings.motionHeading')}
        </h3>
        <button
          type="button"
          role="switch"
          aria-checked={reducedMotion}
          onClick={() => setReducedMotion(!reducedMotion)}
          className="flex min-h-12 w-full items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2.5 text-left text-sm text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <span>{t('settings.motionToggle')}</span>
          <span
            aria-hidden="true"
            className={cn(
              'flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors',
              reducedMotion ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]',
            )}
          >
            <span
              className={cn(
                'h-5 w-5 rounded-full bg-white shadow transition-transform',
                reducedMotion ? 'translate-x-5' : 'translate-x-0',
              )}
            />
          </span>
        </button>
      </section>

      <section aria-labelledby="settings-language-heading" className="space-y-3">
        <h3
          id="settings-language-heading"
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          {t('settings.languageHeading')}
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:max-w-xs">
          {LOCALE_OPTIONS.map((option) => {
            const active = locale === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setLocale(option.value)}
                className={cn(
                  'min-h-11 rounded-xl border px-3 py-2 text-sm transition-colors',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="settings-actions-heading"
        className="mt-auto space-y-3 border-t border-[var(--border-subtle)] pt-4"
      >
        <h3
          id="settings-actions-heading"
          className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
        >
          {t('settings.actionsHeading')}
        </h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={startTour}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <Compass className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('settings.repeatTour')}</span>
          </button>

          <button
            type="button"
            onClick={resetDesktop}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <RotateCcw className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('settings.resetDesktop')}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
