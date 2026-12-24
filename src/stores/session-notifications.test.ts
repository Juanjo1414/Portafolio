/**
 * Pruebas unitarias de `useSessionStore` y `useNotificationsStore`.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '@/core/storage/key-value-storage';
import { useNotificationsStore } from './notifications-store';
import { TOUR_TOTAL_STEPS, useSessionStore, WELCOME_SEEN_KEY } from './session-store';

function createStubStorage(initial?: Record<string, string>): KeyValueStorage {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('useSessionStore', () => {
  beforeEach(() => {
    useSessionStore.getState().resetSessionState();
  });

  it('inicia en boot sin skipIntro, salta a desktop con skipIntro y persiste welcomeSeen', () => {
    const storage = createStubStorage();

    useSessionStore.getState().hydrateSession(storage, { skipIntro: false });
    expect(useSessionStore.getState().phase).toBe('boot');
    expect(useSessionStore.getState().welcomeSeen).toBe(false);

    useSessionStore.getState().finishBoot();
    expect(useSessionStore.getState().phase).toBe('login');

    useSessionStore.getState().enterDesktop();
    expect(useSessionStore.getState().phase).toBe('desktop');

    useSessionStore.getState().markWelcomeSeen();
    expect(storage.getItem(WELCOME_SEEN_KEY)).toBe('true');

    useSessionStore.getState().hydrateSession(storage, { skipIntro: true });
    expect(useSessionStore.getState().phase).toBe('desktop');
    expect(useSessionStore.getState().welcomeSeen).toBe(true);

    useSessionStore
      .getState()
      .hydrateSession(storage, { skipIntro: false, bootCompletedInSession: true });
    expect(useSessionStore.getState().phase).toBe('desktop');
  });

  it('gestiona el recorrido guiado paso a paso, el menú de inicio y la pista por inactividad', () => {
    const storage = createStubStorage();
    useSessionStore.getState().hydrateSession(storage, { skipIntro: true });

    useSessionStore.getState().toggleStartMenu();
    expect(useSessionStore.getState().startMenuOpen).toBe(true);

    useSessionStore.getState().setStartMenuOpen(false);
    expect(useSessionStore.getState().startMenuOpen).toBe(false);

    useSessionStore.getState().toggleStartMenu();
    useSessionStore.getState().startTour();
    expect(useSessionStore.getState().startMenuOpen).toBe(false);
    expect(useSessionStore.getState().tourActive).toBe(true);
    expect(useSessionStore.getState().tourStep).toBe(0);

    for (let i = 0; i < TOUR_TOTAL_STEPS; i++) {
      useSessionStore.getState().nextTourStep();
    }
    expect(useSessionStore.getState().tourActive).toBe(false);

    useSessionStore.getState().startTour();
    useSessionStore.getState().endTour();
    expect(useSessionStore.getState().tourActive).toBe(false);

    useSessionStore.getState().markInactivityHintShown();
    expect(useSessionStore.getState().inactivityHintShown).toBe(true);
  });
});

describe('useNotificationsStore', () => {
  beforeEach(() => {
    useNotificationsStore.getState().clearAll();
  });

  it('publica, limita a 3 elementos visibles y descarta notificaciones', () => {
    const store = useNotificationsStore.getState();
    const id1 = store.notify({ title: 'Uno' });
    store.notify({ title: 'Dos' });
    store.notify({ title: 'Tres' });
    const id4 = store.notify({ title: 'Cuatro', tone: 'success' });

    expect(useNotificationsStore.getState().items).toHaveLength(3);
    expect(useNotificationsStore.getState().items.some((n) => n.id === id1)).toBe(false);

    store.dismiss(id4);
    expect(useNotificationsStore.getState().items).toHaveLength(2);
  });
});
