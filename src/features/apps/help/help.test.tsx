/**
 * Pruebas de componente de la aplicación "Ayuda" (`src/features/apps/help/`).
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';
import { makePortfolioContent, makeSiteGuideEntry } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import HelpApp from './index';

const CONTENT = makePortfolioContent({
  siteGuide: [
    makeSiteGuideEntry({
      id: 'nav-1',
      category: 'navegacion',
      question: { es: '¿Cómo muevo una ventana?' },
      answer: { es: 'Arrastra desde la barra superior.' },
    }),
    makeSiteGuideEntry({
      id: 'cv-1',
      category: 'cv',
      question: { es: '¿Dónde descargo el PDF?' },
      answer: { es: 'Desde la app Hoja de vida.' },
    }),
  ],
});

describe('HelpApp', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useSessionStore.getState().resetSessionState();
  });

  it('muestra preguntas desde siteGuide, filtra por categoría y ejecuta acciones rápidas', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HelpApp />, { content: CONTENT });

    expect(screen.getByText('¿Cómo muevo una ventana?')).toBeInTheDocument();
    expect(screen.getByText('¿Dónde descargo el PDF?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Hoja de vida' }));
    expect(screen.getByText('¿Dónde descargo el PDF?')).toBeInTheDocument();
    expect(screen.queryByText('¿Cómo muevo una ventana?')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Repetir recorrido guiado' }));
    expect(useSessionStore.getState().tourActive).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Preguntarle al asistente' }));
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'assistant')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Restablecer escritorio' }));
    expect(useWindowStore.getState().windows).toHaveLength(0);
  });
});
