/**
 * Pruebas de componente de `RecruiterView`.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makePortfolioContent } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import { RecruiterView } from './RecruiterView';

describe('RecruiterView', () => {
  it('muestra la hoja de vida reutilizando CvDocument y permite volver al escritorio', async () => {
    const user = userEvent.setup();
    const onExit = vi.fn();
    const content = makePortfolioContent();

    renderWithProviders(<RecruiterView onExit={onExit} />, { content });

    expect(screen.getByTestId('recruiter-view')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: content.profile.fullName })).toBeVisible();
    expect(screen.getByTestId('recruiter-download-pdf').getAttribute('href')).toMatch(/\.pdf$/);

    await user.click(screen.getByTestId('recruiter-exit'));
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
