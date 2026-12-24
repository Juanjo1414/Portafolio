/**
 * Pruebas de componente de `TerminalApp`.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { makePortfolioContent } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import TerminalApp from './index';

describe('TerminalApp', () => {
  it('ejecuta comandos rápidos y escritos, y soporta autocompletado y clear', async () => {
    const user = userEvent.setup();
    const content = makePortfolioContent();
    renderWithProviders(<TerminalApp />, { content });

    await user.click(screen.getByRole('button', { name: 'whoami' }));
    expect(screen.getByTestId('terminal-output')).toHaveTextContent(content.profile.fullName);

    const input = screen.getByRole('textbox', { name: 'Comando de terminal' });
    await user.type(input, 'cle');
    await user.keyboard('{Tab}');
    expect(input).toHaveValue('clear');

    await user.keyboard('{Enter}');
    expect(screen.getByTestId('terminal-output').textContent).toBe('');
  });
});
