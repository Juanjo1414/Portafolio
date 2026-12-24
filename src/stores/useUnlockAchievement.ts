/**
 * Hook para avisar que el visitante hizo algo que puede desbloquear un logro.
 *
 * Reúne los dos pasos que siempre van juntos: registrar el evento en el store de
 * logros y mostrar una notificación por cada logro nuevo.
 */

import { useCallback } from 'react';
import type { AchievementDefinition, AchievementEvent } from '@/core/achievements/definitions';
import { translate } from '@/shared/i18n/useT';
import { useAchievementsStore } from './achievements-store';
import { useNotificationsStore } from './notifications-store';
import { useSettingsStore } from './settings-store';

/**
 * Muestra una notificación por cada logro recién desbloqueado.
 *
 * @param unlocked  Logros que acaban de desbloquearse (puede venir vacío).
 */
export function notifyUnlocked(unlocked: readonly AchievementDefinition[]): void {
  const { locale } = useSettingsStore.getState();
  for (const item of unlocked) {
    useNotificationsStore.getState().notify({
      title: `${translate('achievements.toastPrefix', locale)}: ${item.title[locale]}`,
      body: `${item.description[locale]} (+${item.xp} XP)`,
      tone: 'success',
      durationMs: 5000,
    });
  }
}

/**
 * Devuelve la función que registra un evento de logro.
 *
 * @returns Función estable que recibe el evento (por ejemplo, `'theme-changed'`).
 * @example
 * const unlockAchievement = useUnlockAchievement();
 * unlockAchievement('terminal-used');
 */
export function useUnlockAchievement(): (event: AchievementEvent) => void {
  const emit = useAchievementsStore((s) => s.emit);
  return useCallback((event) => notifyUnlocked(emit(event)), [emit]);
}
