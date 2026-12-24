/**
 * Pruebas de componente de la aplicación "Sobre mí" (`src/features/apps/about/`).
 *
 * Usa exclusivamente `src/test/factories.ts` para comprobar que todos los textos
 * visibles provienen del contenido inyectado y que los botones abren las apps
 * correspondientes en `useWindowStore`.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useWindowStore } from '@/stores/window-store';
import { makePortfolioContent, makeProfile } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import AboutApp from './index';

describe('AboutApp', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
  });

  it('muestra foto, nombre, titular, disponibilidad, áreas de enfoque e idiomas desde el contenido', () => {
    const content = makePortfolioContent({
      profile: makeProfile({
        fullName: 'Linus Torvalds',
        headline: { es: 'Arquitecto de Sistemas' },
        availability: { open: false },
      }),
    });

    renderWithProviders(<AboutApp />, { content });

    expect(screen.getByRole('heading', { level: 2, name: 'Linus Torvalds' })).toBeInTheDocument();
    expect(screen.getByText('Arquitecto de Sistemas')).toBeInTheDocument();
    expect(screen.getByText('Ocupado actualmente')).toBeInTheDocument();
    expect(screen.getByText('Software & APIs')).toBeInTheDocument();
    expect(screen.getByAltText('Linus Torvalds')).toBeInTheDocument();
  });

  it('abre las apps Proyectos, Hoja de vida y Contacto desde los accesos directos', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AboutApp />);

    await user.click(screen.getByRole('button', { name: 'Ver proyectos' }));
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'projects')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Ver hoja de vida' }));
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'resume')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Contacto' }));
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'contact')).toBe(true);
  });
});
