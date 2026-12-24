/**
 * Store de preferencias visuales e idioma del sistema operativo (`settings-store.ts`).
 *
 * Administra el tema (`dark`, `light`, `system`), el color de acento, el fondo
 * del escritorio (`telemetry`, `aurora`, `minimal`), el idioma y la preferencia
 * de movimiento reducido. La persistencia se inyecta mediante el contrato
 * `KeyValueStorage` (inversión de dependencias) y se valida con Zod al hidratar
 * para evitar que datos corruptos en `localStorage` rompan la UI.
 */

import { z } from 'zod';
import { create } from 'zustand';
import type { Locale } from '@/core/content/types';
import type { KeyValueStorage } from '@/core/storage/key-value-storage';

/** Modos de tema soportados por JuanjoOS. */
export type ThemeMode = 'dark' | 'light' | 'system';

/** Paletas de color de acento con contraste AA verificado en ambos temas. */
export type AccentColor = 'cyan' | 'emerald' | 'indigo' | 'amber' | 'rose';

/** Fondos visuales disponibles para el escritorio. */
export type WallpaperMode = 'telemetry' | 'aurora' | 'minimal';

/** Clave de almacenamiento utilizada al persistir la configuración del usuario. */
export const SETTINGS_STORAGE_KEY = 'settings';

const PersistedSettingsSchema = z.object({
  theme: z.enum(['dark', 'light', 'system']),
  accent: z.enum(['cyan', 'emerald', 'indigo', 'amber', 'rose']),
  wallpaper: z.enum(['telemetry', 'aurora', 'minimal']).default('telemetry'),
  locale: z.enum(['es', 'en']),
  reducedMotion: z.boolean(),
});

/** Valores iniciales por defecto antes de hidratar preferencias guardadas. */
export const DEFAULT_SETTINGS = {
  theme: 'dark' as ThemeMode,
  accent: 'cyan' as AccentColor,
  wallpaper: 'telemetry' as WallpaperMode,
  locale: 'es' as Locale,
  reducedMotion: false,
};

/**
 * Contrato de estado y acciones del store de configuración.
 */
export interface SettingsStoreState {
  /** Tema seleccionado por el visitante. */
  theme: ThemeMode;
  /** Color de acento activo. */
  accent: AccentColor;
  /** Fondo activo del escritorio. */
  wallpaper: WallpaperMode;
  /** Idioma activo de la interfaz y del contenido. */
  locale: Locale;
  /** Indica si el usuario prefirió desactivar animaciones desde Configuración. */
  reducedMotion: boolean;
  /** Indica si ya se hidrató desde `KeyValueStorage`. */
  hydrated: boolean;
  /** Inyecta la implementación de almacenamiento y restaura preferencias guardadas. */
  hydrate: (storage: KeyValueStorage) => void;
  /** Cambia el tema y lo persiste. */
  setTheme: (theme: ThemeMode) => void;
  /** Cambia el color de acento y lo persiste. */
  setAccent: (accent: AccentColor) => void;
  /** Cambia el fondo del escritorio y lo persiste. */
  setWallpaper: (wallpaper: WallpaperMode) => void;
  /** Cambia el idioma y lo persiste. */
  setLocale: (locale: Locale) => void;
  /** Activa o desactiva la reducción manual de animaciones. */
  setReducedMotion: (reducedMotion: boolean) => void;
  /** Restablece la configuración a los valores de fábrica. */
  resetSettings: () => void;
}

let activeStorage: KeyValueStorage | null = null;

function persist(state: {
  theme: ThemeMode;
  accent: AccentColor;
  wallpaper: WallpaperMode;
  locale: Locale;
  reducedMotion: boolean;
}): void {
  if (!activeStorage) return;
  activeStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state));
}

/**
 * Store global de preferencias visuales e idioma de JuanjoOS.
 */
export const useSettingsStore = create<SettingsStoreState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  hydrated: false,

  hydrate: (storage) => {
    activeStorage = storage;
    const raw = storage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      set({ hydrated: true });
      return;
    }

    try {
      const parsed = PersistedSettingsSchema.safeParse(JSON.parse(raw));
      if (parsed.success) {
        set({ ...parsed.data, hydrated: true });
        return;
      }
    } catch {
      // Si el JSON guardado está dañado, restauramos valores por defecto de forma segura.
    }

    set({ ...DEFAULT_SETTINGS, hydrated: true });
  },

  setTheme: (theme) => {
    set({ theme });
    const { accent, wallpaper, locale, reducedMotion } = get();
    persist({ theme, accent, wallpaper, locale, reducedMotion });
  },

  setAccent: (accent) => {
    set({ accent });
    const { theme, wallpaper, locale, reducedMotion } = get();
    persist({ theme, accent, wallpaper, locale, reducedMotion });
  },

  setWallpaper: (wallpaper) => {
    set({ wallpaper });
    const { theme, accent, locale, reducedMotion } = get();
    persist({ theme, accent, wallpaper, locale, reducedMotion });
  },

  setLocale: (locale) => {
    set({ locale });
    const { theme, accent, wallpaper, reducedMotion } = get();
    persist({ theme, accent, wallpaper, locale, reducedMotion });
  },

  setReducedMotion: (reducedMotion) => {
    set({ reducedMotion });
    const { theme, accent, wallpaper, locale } = get();
    persist({ theme, accent, wallpaper, locale, reducedMotion });
  },

  resetSettings: () => {
    set({ ...DEFAULT_SETTINGS });
    if (activeStorage) {
      activeStorage.removeItem(SETTINGS_STORAGE_KEY);
    }
  },
}));
