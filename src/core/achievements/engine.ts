/**
 * Motor puro de evaluación de logros y cálculo de XP (`src/core/achievements/engine.ts`).
 */

import { ACHIEVEMENTS, type AchievementDefinition, type AchievementEvent } from './definitions';

/** Resultado de procesar un evento de exploración. */
export interface UnlockResult {
  /** Lista actualizada de IDs desbloqueados (sin duplicados). */
  unlockedIds: string[];
  /** Logros recién desbloqueados por este evento. */
  newlyUnlocked: AchievementDefinition[];
}

/**
 * Evalúa qué logros nuevos se desbloquean ante un evento sin mutar el estado previo.
 *
 * @param currentUnlockedIds  IDs ya desbloqueados.
 * @param event               Evento ocurrido en la aplicación.
 * @returns Nueva lista acumulada y los logros recién ganados.
 */
export function processAchievementEvent(
  currentUnlockedIds: readonly string[],
  event: AchievementEvent,
): UnlockResult {
  const existing = new Set(currentUnlockedIds);
  const newlyUnlocked: AchievementDefinition[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (achievement.event === event && !existing.has(achievement.id)) {
      existing.add(achievement.id);
      newlyUnlocked.push(achievement);
    }
  }

  return {
    unlockedIds: Array.from(existing),
    newlyUnlocked,
  };
}

/**
 * Suma el total de puntos XP de los logros desbloqueados.
 *
 * @param unlockedIds  IDs desbloqueados por el visitante.
 * @returns XP acumulado.
 */
export function calculateTotalXp(unlockedIds: readonly string[]): number {
  const unlockedSet = new Set(unlockedIds);
  return ACHIEVEMENTS.reduce((sum, item) => (unlockedSet.has(item.id) ? sum + item.xp : sum), 0);
}
