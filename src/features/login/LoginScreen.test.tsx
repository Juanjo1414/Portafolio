/**
 * Pruebas de componente de `LoginScreen.tsx`.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { LoginScreen } from './LoginScreen';

describe('LoginScreen', () => {
  it('muestra el perfil sin campos de contraseña y dispara Entrar o Modo reclutador', async () => {
    const user = userEvent.setup();
    const onEnter = vi.fn();
    const onRecruiter = vi.fn();

    renderWithProviders(<LoginScreen onEnter={onEnter} onEnterRecruiterMode={onRecruiter} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/contraseña|password/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(onEnter).toHaveBeenCalledTimes(1);

    await user.click(screen.getByTestId('login-recruiter-btn'));
    expect(onRecruiter).toHaveBeenCalledTimes(1);
  });

  it('permite entrar presionando la tecla Enter', async () => {
    const user = userEvent.setup();
    const onEnter = vi.fn();

    renderWithProviders(<LoginScreen onEnter={onEnter} onEnterRecruiterMode={vi.fn()} />);

    await user.keyboard('{Enter}');
    expect(onEnter).toHaveBeenCalledTimes(1);
  });
});
