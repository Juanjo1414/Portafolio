/**
 * Pruebas de componente de `AchievementsApp`.
 */

import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAchievementsStore } from '@/stores/achievements-store';
import { renderWithProviders } from '@/test/render';
import AchievementsApp from './index';

describe('AchievementsApp', () => {
  beforeEach(() => {
    useAchievementsStore.getState().reset();
  });

  it('muestra el XP acumulado y refleja los logros desbloqueados', () => {
    useAchievementsStore.getState().emit('entered-desktop');
    useAchievementsStore.getState().emit('terminal-used');

    renderWithProviders(<AchievementsApp />);

    expect(screen.getByText(/80 \/ 230 XP/)).toBeVisible();
    expect(screen.getByTestId('achievement-hacker')).toHaveTextContent('Desbloqueado');
    expect(screen.getByTestId('achievement-hello-ai')).toHaveTextContent('Por descubrir');
  });
});
