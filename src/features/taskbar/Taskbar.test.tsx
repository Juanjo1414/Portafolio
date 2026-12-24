/**
 * Pruebas de componente de la barra de tareas (`Taskbar.tsx`).
 *
 * Verifican accesos permanentes («Hoja de vida» y «Ayuda»), alternancia de
 * tema y control de ventanas abiertas con nombre visible.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import { DEFAULT_SETTINGS, useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { renderWithProviders } from '@/test/render';
import { Taskbar } from './Taskbar';

describe('Taskbar', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, hydrated: true });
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
