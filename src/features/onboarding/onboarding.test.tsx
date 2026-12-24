/**
 * Pruebas de componente de `WelcomeCard`, `GuidedTour` e `InactivityHint`.
 */

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSessionStore } from '@/stores/session-store';
import { useWindowStore } from '@/stores/window-store';
import { renderWithProviders } from '@/test/render';
import { GuidedTour } from './GuidedTour';
import { InactivityHint } from './InactivityHint';
import { WelcomeCard } from './WelcomeCard';

describe('onboarding', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useSessionStore.getState().resetSessionState();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('WelcomeCard ofrece cuatro accesos directos, marca bienvenida vista y permite iniciar el recorrido', async () => {
    const user = userEvent.setup();
    renderWithProviders(<WelcomeCard />);

    expect(screen.getByRole('heading', { level: 1, name: /Ada Lovelace/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver mi hoja de vida' }));
    expect(useWindowStore.getState().windows[0]?.appId).toBe('resume');
    expect(useSessionStore.getState().welcomeSeen).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Ver mis proyectos' }));
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'projects')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Preguntarle al asistente' }));
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'assistant')).toBe(true);

    await user.click(screen.getByRole('button', { name: /Te muestro cómo funciona/i }));
    expect(useSessionStore.getState().tourActive).toBe(true);
  });

  it('GuidedTour avanza por los 4 pasos y puede saltarse con botón o Escape', async () => {
    const user = userEvent.setup();
    useSessionStore.getState().startTour();

    renderWithProviders(<GuidedTour />);

    expect(screen.getByText('Paso 1 / 4')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText('Paso 2 / 4')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Entendido, empezar' }));

    expect(useSessionStore.getState().tourActive).toBe(false);

    act(() => {
      useSessionStore.getState().startTour();
    });
    await user.keyboard('{Escape}');
    expect(useSessionStore.getState().tourActive).toBe(false);
  });

  it('InactivityHint aparece tras el retardo, abre Sobre mí y se marca como vista', async () => {
    vi.useFakeTimers();
    useSessionStore.getState().markWelcomeSeen();

    renderWithProviders(<InactivityHint delayMs={500} />);

    expect(screen.queryByTestId('inactivity-hint')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByTestId('inactivity-hint')).toBeInTheDocument();

    act(() => {
      screen.getByRole('button', { name: 'Toca aquí para conocerme' }).click();
    });
    expect(useWindowStore.getState().windows[0]?.appId).toBe('about');
    expect(useSessionStore.getState().inactivityHintShown).toBe(true);
  });

  it('InactivityHint puede descartarse manualmente con el botón cerrar', () => {
    vi.useFakeTimers();
    useSessionStore.getState().markWelcomeSeen();

    renderWithProviders(<InactivityHint delayMs={200} />);

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.getByTestId('inactivity-hint')).toBeInTheDocument();

    act(() => {
      screen.getByRole('button', { name: 'Cerrar sugerencia' }).click();
    });
    expect(useSessionStore.getState().inactivityHintShown).toBe(true);
    expect(screen.queryByTestId('inactivity-hint')).not.toBeInTheDocument();
  });
});
