/**
 * Pruebas unitarias de `useWindowStore`, incluyendo `preferMaximized` (modo tablet).
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { useWindowStore } from './window-store';

describe('useWindowStore', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useWindowStore.getState().setPreferMaximized(false);
  });

  it('abre ventanas en estado normal en escritorio y maximizadas por defecto en modo tablet', () => {
    const about = getAppById('about')!;
    useWindowStore.getState().openApp(toWindowAppSpec(about));
    expect(useWindowStore.getState().windows[0]?.status).toBe('normal');

    useWindowStore.getState().resetDesktop();
    useWindowStore.getState().setPreferMaximized(true);
    useWindowStore.getState().openApp(toWindowAppSpec(about));
    expect(useWindowStore.getState().windows[0]?.status).toBe('maximized');
  });

  it('permite sobrescribir preferMaximized cuando una apertura indica maximized explícitamente', () => {
    const projects = getAppById('projects')!;
    useWindowStore.getState().setPreferMaximized(true);
    useWindowStore.getState().openApp(toWindowAppSpec(projects), { maximized: false });
    expect(useWindowStore.getState().windows[0]?.status).toBe('normal');
  });
});
