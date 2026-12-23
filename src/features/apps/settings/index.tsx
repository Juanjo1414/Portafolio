'use client';

/**
 * Punto de entrada de la aplicación "Configuración" (`src/features/apps/settings/`).
 *
 * Permite cambiar el tema (oscuro, claro, sistema) y el color de acento desde
 * esta fase fundacional, y se ampliará con fondos y accesibilidad en la Fase 4 (`F4-T4`).
 */

import type { ReactNode } from 'react';
import { type AccentColor, type ThemeMode, useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';

const THEME_OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string }> = [
  { value: 'dark', label: 'Oscuro' },
  { value: 'light', label: 'Claro' },
  { value: 'system', label: 'Sistema' },
];

const ACCENT_OPTIONS: ReadonlyArray<{ value: AccentColor; label: string; swatch: string }> = [
  { value: 'cyan', label: 'Cian', swatch: '#38bdf8' },
  { value: 'emerald', label: 'Esmeralda', swatch: '#10b981' },
  { value: 'indigo', label: 'Índigo', swatch: '#818cf8' },
  { value: 'amber', label: 'Ámbar', swatch: '#f59e0b' },
  { value: 'rose', label: 'Coral', swatch: '#fb7185' },
];

/**
 * Componente principal de la app Configuración.
 *
 * @returns Panel de personalización de tema, color de acento y restablecimiento.
 */
export default function SettingsApp(): ReactNode {
  const theme = useSettingsStore((s) => s.theme);
  const accent = useSettingsStore((s) => s.accent);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setAccent = useSettingsStore((s) => s.setAccent);
  const resetDesktop = useWindowStore((s) => s.resetDesktop);

  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto p-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">Apariencia</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Personaliza el tema y el color de acento de JuanjoOS. Tus preferencias se guardan
          automáticamente.
        </p>
      </div>

      <section aria-labelledby="settings-theme-heading" className="space-y-3">
        <h3 id="settings-theme-heading" className="text-sm font-medium text-[var(--text-primary)]">
          Tema visual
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
                className={
                  active
                    ? 'min-h-11 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-2 text-sm font-medium text-[var(--text-primary)]'
                    : 'min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="settings-accent-heading" className="space-y-3">
        <h3 id="settings-accent-heading" className="text-sm font-medium text-[var(--text-primary)]">
          Color de acento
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
                className={
                  active
                    ? 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)]'
                    : 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: option.swatch }}
                />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-auto border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={resetDesktop}
          className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
        >
          Restablecer escritorio (cerrar ventanas)
        </button>
      </section>
    </div>
  );
}
