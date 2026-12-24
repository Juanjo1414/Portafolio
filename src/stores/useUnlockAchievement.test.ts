/**
 * Pruebas de `useUnlockAchievement`: registrar un evento y avisar al visitante.
 */

import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAchievementsStore } from './achievements-store';
import { useNotificationsStore } from './notifications-store';
import { useUnlockAchievement } from './useUnlockAchievement';

describe('useUnlockAchievement', () => {
  beforeEach(() => {
    useAchievementsStore.getState().reset();
    useNotificationsStore.setState({ items: [] });
  });

  it('avisa una sola vez aunque el evento se repita', () => {
    const { result } = renderHook(() => useUnlockAchievement());

    result.current('terminal-used');
    result.current('terminal-used');

    expect(useNotificationsStore.getState().items).toHaveLength(1);
  });
});
