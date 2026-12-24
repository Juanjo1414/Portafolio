/**
 * Pruebas unitarias de `useAchievementsStore`.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryStorage } from '@/infrastructure/storage/memory-storage';
import { useAchievementsStore } from './achievements-store';

describe('useAchievementsStore', () => {
  beforeEach(() => {
    useAchievementsStore.getState().reset();
  });

  it('persiste los logros en KeyValueStorage y desbloquea curious tras 3 apps distintas', () => {
    const storage = new MemoryStorage();
    useAchievementsStore.getState().hydrate(storage);

    expect(useAchievementsStore.getState().recordAppOpened('about')).toEqual([]);
    expect(useAchievementsStore.getState().recordAppOpened('projects')).toEqual([]);
    const unlocked = useAchievementsStore.getState().recordAppOpened('resume');
    expect(unlocked.map((a) => a.id)).toEqual(['curious']);

    useAchievementsStore.getState().reset();
    useAchievementsStore.getState().hydrate(storage);
    expect(useAchievementsStore.getState().unlockedIds).toContain('curious');
  });
});
