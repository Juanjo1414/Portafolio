/**
 * Pruebas de componente del escritorio (`Desktop.tsx`).
 *
 * Comprueban que el escritorio muestra los datos desde `PortfolioContent`, abre
 * aplicaciones con un solo clic y oculta la tarjeta guía cuando hay ventanas visibles.
 */

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useWindowStore } from '@/stores/window-store';
import { makePortfolioContent, makeProfile } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import { Desktop } from './Desktop';

describe('Desktop', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
  });

  it('muestra el perfil desde contenido y abre una app con un solo clic', async () => {
    const user = userEvent.setup();
    const content = makePortfolioContent({
      profile: makeProfile({ fullName: 'Ada Lovelace', location: 'Medellín, Colombia' }),
    });

    renderWithProviders(<Desktop />, { content });

    expect(screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' })).toBeInTheDocument();
    expect(screen.getByTestId('desktop-icon-about')).toBeInTheDocument();

    await user.click(screen.getByTestId('desktop-icon-projects'));
    expect(useWindowStore.getState().windows).toHaveLength(1);
    expect(useWindowStore.getState().windows[0]?.appId).toBe('projects');

    // Cuando hay una ventana visible, la tarjeta vacía central desaparece
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Ada Lovelace' }),
    ).not.toBeInTheDocument();
  });

  it('permite abrir la hoja de vida y proyectos desde los botones rápidos del escritorio vacío', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Desktop />);

    await user.click(screen.getByRole('button', { name: /Ver hoja de vida/i }));
    expect(useWindowStore.getState().windows[0]?.appId).toBe('resume');

    act(() => {
      useWindowStore.getState().resetDesktop();
    });
    await user.click(screen.getByRole('button', { name: /Ver proyectos/i }));
    expect(useWindowStore.getState().windows[0]?.appId).toBe('projects');
  });
});
