/**
 * Pruebas de componente del escritorio (`Desktop.tsx`).
 *
 * Comprueban que el escritorio muestra la Bienvenida en primera visita, la
 * tarjeta vacía compacta tras verla, abre aplicaciones con un solo clic y oculta
 * la tarjeta central cuando hay ventanas visibles.
 */

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';
import { makePortfolioContent, makeProfile } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import { Desktop } from './Desktop';

describe('Desktop', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useSessionStore.getState().resetSessionState();
  });

  it('muestra la Bienvenida en primera visita y abre una app con un solo clic', async () => {
    const user = userEvent.setup();
    const content = makePortfolioContent({
      profile: makeProfile({ fullName: 'Ada Lovelace', location: 'Medellín, Colombia' }),
    });

    renderWithProviders(<Desktop />, { content });

    expect(screen.getByTestId('welcome-card')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /Ada Lovelace/i })).toBeInTheDocument();
    expect(screen.getByTestId('desktop-icon-about')).toBeInTheDocument();

    await user.click(screen.getByTestId('desktop-icon-projects'));
    expect(useWindowStore.getState().windows).toHaveLength(1);
    expect(useWindowStore.getState().windows[0]?.appId).toBe('projects');
    expect(useSessionStore.getState().welcomeSeen).toBe(true);

    // Cuando hay una ventana visible, la tarjeta central desaparece
    expect(
      screen.queryByRole('heading', { level: 1, name: /Ada Lovelace/i }),
    ).not.toBeInTheDocument();
  });

  it('muestra la tarjeta compacta vacía tras cerrar la Bienvenida y permite abrir CV y proyectos', async () => {
    const user = userEvent.setup();
    useSessionStore.getState().markWelcomeSeen();

    renderWithProviders(<Desktop />);

    expect(screen.queryByTestId('welcome-card')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Ver hoja de vida/i }));
    expect(useWindowStore.getState().windows[0]?.appId).toBe('resume');

    act(() => {
      useWindowStore.getState().resetDesktop();
    });
    await user.click(screen.getByRole('button', { name: /Ver proyectos/i }));
    expect(useWindowStore.getState().windows[0]?.appId).toBe('projects');
  });
});
