/**
 * Store Zustand para logros opcionales y XP (`achievements-store.ts`).
 *
 * Delega las reglas puras en `src/core/achievements/engine.ts` y persiste los
 * IDs desbloqueados mediante `KeyValueStorage` (inyectado en `OsRoot.tsx`).
 */

import { create } from 'zustand';
import type { AchievementDefinition, AchievementEvent } from '@/core/achievements/definitions';
import { processAchievementEvent } from '@/core/achievements/engine';
import type { KeyValueStorage } from '@/core/storage/key-value-storage';

/** Clave de almacenamiento para los logros desbloqueados. */
export const ACHIEVEMENTS_STORAGE_KEY = 'achievements-unlocked';

/** Contrato de estado y acciones de `useAchievementsStore`. */
export interface AchievementsStoreState {
  /** Lista de IDs de logros desbloqueados. */
  unlockedIds: string[];
  /** Apps únicas abiertas en la sesión para disparar `opened-3-apps`. */
  visitedAppIds: string[];
  /** Hidrata el progreso guardado desde `KeyValueStorage`. */
  hydrate: (storage: KeyValueStorage) => void;
  /** Emite un evento de logro y devuelve los logros recién desbloqueados. */
  emit: (event: AchievementEvent) => AchievementDefinition[];
  /** Registra la apertura de una app para desbloquear `curious` al llegar a 3 distintas. */
  recordAppOpened: (appId: string) => AchievementDefinition[];
  /** Reinicia el estado en memoria (útil en pruebas). */
  reset: () => void;
}

let storageRef: KeyValueStorage | null = null;

function persist(ids: string[]): void {
  storageRef?.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(ids));
}

/**
 * Store global de logros y progreso de exploración.
 */
export const useAchievementsStore = create<AchievementsStoreState>((set, get) => ({
  unlockedIds: [],
  visitedAppIds: [],

  hydrate: (storage) => {
    storageRef = storage;
    const raw = storage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((item): item is string => typeof item === 'string');
        set({ unlockedIds: valid });
      }
    } catch {
      // Ignoramos datos corruptos sin romper la carga del sitio.
    }
  },

  emit: (event) => {
    const result = processAchievementEvent(get().unlockedIds, event);
    if (result.newlyUnlocked.length > 0) {
      set({ unlockedIds: result.unlockedIds });
      persist(result.unlockedIds);
    }
    return result.newlyUnlocked;
  },

  recordAppOpened: (appId) => {
    const currentVisited = new Set(get().visitedAppIds);
    currentVisited.add(appId);
    const nextVisited = Array.from(currentVisited);
    set({ visitedAppIds: nextVisited });
    if (nextVisited.length >= 3) {
      return get().emit('opened-3-apps');
    }
    return [];
  },

  reset: () => set({ unlockedIds: [], visitedAppIds: [] }),
}));
