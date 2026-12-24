/**
 * Pruebas de componente de `NotificationCenter.tsx`.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useNotificationsStore } from '@/stores/notifications-store';
import { renderWithProviders } from '@/test/render';
import { NotificationCenter } from './NotificationCenter';

describe('NotificationCenter', () => {
  beforeEach(() => {
    useNotificationsStore.getState().clearAll();
  });

  it('muestra las notificaciones activas y permite cerrarlas manualmente', async () => {
    const user = userEvent.setup();
    useNotificationsStore.getState().notify({
      title: '¡Bienvenido!',
      body: 'Prueba el buscador con Ctrl + K.',
      tone: 'success',
      durationMs: 0,
    });

    renderWithProviders(<NotificationCenter />);

    expect(screen.getByText('¡Bienvenido!')).toBeInTheDocument();
    expect(screen.getByText('Prueba el buscador con Ctrl + K.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cerrar notificación' }));
    expect(screen.queryByText('¡Bienvenido!')).not.toBeInTheDocument();
  });

  it('renderiza los tonos info y warning correctamente', () => {
    useNotificationsStore.getState().notify({ title: 'Info toast', tone: 'info', durationMs: 0 });
    useNotificationsStore
      .getState()
      .notify({ title: 'Warning toast', tone: 'warning', durationMs: 0 });

    renderWithProviders(<NotificationCenter />);

    expect(screen.getByText('Info toast')).toBeInTheDocument();
    expect(screen.getByText('Warning toast')).toBeInTheDocument();
  });
});
