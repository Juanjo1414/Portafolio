/**
 * Pruebas de componente de `MobileShell` y `MobileAppView`.
 *
 * Verifica la pantalla de inicio móvil, la apertura a pantalla completa de apps,
 * el botón «← Inicio», la integración con el botón atrás del navegador (`popstate`)
 * y la presencia de los accesos directos de Hoja de vida y Ayuda.
 */

import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { makePortfolioContent } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import { MobileShell } from './MobileShell';

describe('MobileShell', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
    useSettingsStore.setState({ theme: 'dark', locale: 'es' });
    window.history.replaceState({}, '', '/');
  });

  it('muestra la tarjeta de perfil, el botón de hoja de vida, la ayuda y el dock de 4 apps', () => {
    const content = makePortfolioContent();
    renderWithProviders(<MobileShell />, { content });

    expect(screen.getByRole('heading', { level: 1, name: content.profile.fullName })).toBeVisible();
    expect(screen.getByTestId('mobile-resume-cta')).toBeVisible();
    expect(screen.getByTestId('mobile-help-button')).toBeVisible();

    expect(screen.getByTestId('mobile-dock-about')).toBeVisible();
    expect(screen.getByTestId('mobile-dock-projects')).toBeVisible();
    expect(screen.getByTestId('mobile-dock-resume')).toBeVisible();
    expect(screen.getByTestId('mobile-dock-contact')).toBeVisible();
  });

  it('abre una app a pantalla completa y regresa al inicio al pulsar el botón Inicio', async () => {
    const user = userEvent.setup();
    const pushStateSpy = vi.spyOn(window.history, 'pushState');
    const backSpy = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);

    renderWithProviders(<MobileShell />, { content: makePortfolioContent() });

    await user.click(screen.getByTestId('mobile-app-tile-about'));

    expect(await screen.findByTestId('mobile-app-view-about')).toBeVisible();
    expect(pushStateSpy).toHaveBeenCalled();

    await user.click(screen.getByTestId('mobile-back-home'));

    await waitFor(() => {
      expect(screen.getByTestId('mobile-shell')).toBeVisible();
    });
    expect(backSpy).toHaveBeenCalled();

    pushStateSpy.mockRestore();
    backSpy.mockRestore();
  });

  it('cierra la app abierta cuando se dispara el evento popstate del navegador', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MobileShell />, { content: makePortfolioContent() });

    await user.click(screen.getByTestId('mobile-dock-resume'));
    expect(await screen.findByTestId('mobile-app-view-resume')).toBeVisible();

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('mobile-shell')).toBeVisible();
    });
  });

  it('permite abrir la ayuda desde la app abierta y alternar entre modo oscuro y claro', async () => {
    const user = userEvent.setup();
    renderWithProviders(<MobileShell />, { content: makePortfolioContent() });

    await user.click(screen.getByRole('button', { name: 'Cambiar a modo claro' }));
    expect(useSettingsStore.getState().theme).toBe('light');

    await user.click(screen.getByTestId('mobile-app-tile-contact'));
    expect(await screen.findByTestId('mobile-app-view-contact')).toBeVisible();

    await user.click(screen.getByTestId('mobile-app-help'));
    expect(await screen.findByTestId('mobile-app-view-help')).toBeVisible();
  });
});
