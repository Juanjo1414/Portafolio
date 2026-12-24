/**
 * Pruebas unitarias del motor puro de logros y XP.
 */

import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from './definitions';
import { calculateTotalXp, processAchievementEvent } from './engine';

describe('Motor de logros y XP', () => {
  it('desbloquea un logro la primera vez y evita duplicados', () => {
    const first = processAchievementEvent([], 'terminal-used');
    expect(first.newlyUnlocked.map((a) => a.id)).toEqual(['hacker']);
    expect(first.unlockedIds).toEqual(['hacker']);

    const second = processAchievementEvent(first.unlockedIds, 'terminal-used');
    expect(second.newlyUnlocked).toEqual([]);
    expect(second.unlockedIds).toEqual(['hacker']);
  });

  it('calcula correctamente el XP acumulado', () => {
    const total = calculateTotalXp(['first-steps', 'hello-ai']);
    expect(total).toBe(70);

    const maxPossible = ACHIEVEMENTS.reduce((sum, item) => sum + item.xp, 0);
    expect(calculateTotalXp(ACHIEVEMENTS.map((a) => a.id))).toBe(maxPossible);
  });
});
