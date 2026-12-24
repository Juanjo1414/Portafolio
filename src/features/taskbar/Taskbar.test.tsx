/**
 * Pruebas de componente de la barra de tareas (`Taskbar.tsx`).
 *
 * Verifican el botón Inicio, el atajo `Ctrl + K`, los accesos permanentes
 * («Hoja de vida» y «Ayuda»), la alternancia de tema y el control de ventanas
 * abiertas con nombre visible.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { useSessionStore } from '@/stores/session-store';
import { DEFAULT_SETTINGS, useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { renderWithProviders } from '@/test/render';
import { Taskbar } from './Taskbar';

describe('Taskbar', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, hydrated: true });
    useSessionStore.getState().resetSessionState();
  });

  it('alterna el menú de inicio desde el botón Inicio y con el atajo Ctrl + K', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Taskbar />);

    const startBtn = screen.getByRole('button', { name: 'Inicio' });
    expect(startBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(startBtn);
    expect(useSessionStore.getState().startMenuOpen).toBe(true);
    expect(startBtn).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Control>}k{/Control}');
    expect(useSessionStore.getState().startMenuOpen).toBe(false);
  });

  it('mantiene visibles los accesos de Hoja de vida, Ayuda y cambio de tema', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Taskbar />);

    await user.click(screen.getByRole('button', { name: 'Hoja de vida' }));
    expect(useWindowStore.getState().windows[0]?.appId).toBe('resume');

    await user.click(screen.getByRole('button', { name: 'Ayuda' }));
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'help')).toBe(true);

    await user.click(screen.getByRole('button', { name: /Cambiar a modo claro/i }));
    expect(useSettingsStore.getState().theme).toBe('light');
  });

  it('muestra el nombre de cada ventana abierta y permite minimizar o restaurar con un clic', async () => {
    const user = userEvent.setup();
    const about = getAppById('about')!;
    useWindowStore.getState().openApp(toWindowAppSpec(about));

    renderWithProviders(<Taskbar />);

    const windowBtn = screen.getByTestId('taskbar-window-about');
    expect(windowBtn).toHaveTextContent('Sobre mí');
    expect(windowBtn).toHaveAttribute('aria-pressed', 'true');

    await user.click(windowBtn);
    expect(useWindowStore.getState().windows[0]?.status).toBe('minimized');

    await user.click(windowBtn);
    expect(useWindowStore.getState().windows[0]?.status).toBe('normal');
  });
});
