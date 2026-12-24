/**
 * Pruebas unitarias de los stores de Zustand (`window-store.ts` y `settings-store.ts`).
 *
 * Verifican la delegación correcta hacia `window-manager` y la persistencia
 * segura de `settings-store` mediante un `KeyValueStorage` en memoria (sin DOM).
 */

import { beforeEach, describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '@/core/storage/key-value-storage';
import type { WindowAppSpec } from '@/core/window-manager/types';
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, useSettingsStore } from './settings-store';
import { useWindowStore } from './window-store';

function createMemoryStorageStub(initial?: Record<string, string>): KeyValueStorage {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

const SAMPLE_APP: WindowAppSpec = {
  id: 'about',
  title: 'Sobre mí',
  defaultSize: { width: 680, height: 500 },
  minSize: { width: 400, height: 300 },
  singleton: true,
};

describe('useWindowStore', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useWindowStore.getState().setViewport({ width: 1440, height: 900 });
  });

  it('delega apertura, movimiento, maximizado, barra de tareas y cierre al gestor puro', () => {
    const store = useWindowStore.getState();
    store.openApp(SAMPLE_APP);

    const opened = useWindowStore.getState().windows[0]!;
    expect(opened.appId).toBe('about');

    store.moveWindow(opened.id, { x: 120, y: 90 });
    expect(useWindowStore.getState().windows[0]?.position).toEqual({ x: 120, y: 90 });

    store.resizeWindow(opened.id, { width: 760, height: 540 });
    expect(useWindowStore.getState().windows[0]?.size).toEqual({ width: 760, height: 540 });

    store.toggleFromTaskbar(opened.id);
    expect(useWindowStore.getState().windows[0]?.status).toBe('minimized');

    store.focusWindow(opened.id);
    expect(useWindowStore.getState().windows[0]?.status).toBe('normal');

    store.toggleMaximize(opened.id);
    expect(useWindowStore.getState().windows[0]?.status).toBe('maximized');

    store.closeWindow(opened.id);
    expect(useWindowStore.getState().windows).toHaveLength(0);
  });
});

describe('useSettingsStore', () => {
  beforeEach(() => {
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, hydrated: false });
  });

  it('hidrata preferencias válidas (incluyendo compatibilidad sin wallpaper) y persiste los cambios', () => {
    const storage = createMemoryStorageStub({
      [SETTINGS_STORAGE_KEY]: JSON.stringify({
        theme: 'light',
        accent: 'emerald',
        locale: 'en',
        reducedMotion: true,
      }),
    });

    useSettingsStore.getState().hydrate(storage);
    expect(useSettingsStore.getState().theme).toBe('light');
    expect(useSettingsStore.getState().accent).toBe('emerald');
    expect(useSettingsStore.getState().wallpaper).toBe('telemetry');
    expect(useSettingsStore.getState().hydrated).toBe(true);

    useSettingsStore.getState().setTheme('dark');
    useSettingsStore.getState().setAccent('indigo');
    useSettingsStore.getState().setWallpaper('minimal');
    useSettingsStore.getState().setLocale('es');
    useSettingsStore.getState().setReducedMotion(false);

    const saved = JSON.parse(storage.getItem(SETTINGS_STORAGE_KEY) ?? '{}');
    expect(saved).toEqual({
      theme: 'dark',
      accent: 'indigo',
      wallpaper: 'minimal',
      locale: 'es',
      reducedMotion: false,
    });

    useSettingsStore.getState().resetSettings();
    expect(storage.getItem(SETTINGS_STORAGE_KEY)).toBeNull();
  });

  it('vuelve a los valores por defecto si los datos guardados están corruptos', () => {
    const storage = createMemoryStorageStub({
      [SETTINGS_STORAGE_KEY]: '{json-corrupto',
    });

    useSettingsStore.getState().hydrate(storage);
    expect(useSettingsStore.getState().theme).toBe(DEFAULT_SETTINGS.theme);
    expect(useSettingsStore.getState().wallpaper).toBe(DEFAULT_SETTINGS.wallpaper);
    expect(useSettingsStore.getState().hydrated).toBe(true);
  });
});
