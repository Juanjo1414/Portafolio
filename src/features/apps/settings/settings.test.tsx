/**
 * Pruebas de componente de la app Configuración y carga perezosa de apps registradas.
 *
 * Verifica que las apps registradas se montan correctamente y que el panel de
 * Configuración actualiza tema, acento, fondo, animaciones, idioma, recorrido y
 * restablecimiento del escritorio.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { APPS_REGISTRY, getAppById, toWindowAppSpec } from '@/config/apps';
import { useSessionStore } from '@/stores/session-store';
import { DEFAULT_SETTINGS, useSettingsStore } from '@/stores/settings-store';
import { useWindowStore } from '@/stores/window-store';
import { renderWithProviders } from '@/test/render';
import SettingsApp from './index';

describe('SettingsApp y aplicaciones registradas', () => {
  beforeEach(() => {
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, hydrated: true });
    useWindowStore.getState().resetDesktop();
    useSessionStore.getState().resetSessionState();
  });

  it('permite cambiar tema, acento, fondo, animaciones, idioma y ejecutar acciones rápidas', async () => {
    const user = userEvent.setup();
    const about = getAppById('about')!;
    useWindowStore.getState().openApp(toWindowAppSpec(about));
    expect(useWindowStore.getState().windows).toHaveLength(1);

    renderWithProviders(<SettingsApp />);

    await user.click(screen.getByRole('button', { name: 'Claro' }));
    expect(useSettingsStore.getState().theme).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Esmeralda' }));
    expect(useSettingsStore.getState().accent).toBe('emerald');

    await user.click(screen.getByRole('button', { name: 'Color plano' }));
    expect(useSettingsStore.getState().wallpaper).toBe('minimal');

    const motionSwitch = screen.getByRole('switch', {
      name: /Reducir animaciones/i,
    });
    expect(motionSwitch).toHaveAttribute('aria-checked', 'false');
    await user.click(motionSwitch);
    expect(useSettingsStore.getState().reducedMotion).toBe(true);

    await user.click(screen.getByRole('button', { name: 'English' }));
    expect(useSettingsStore.getState().locale).toBe('en');

    await user.click(screen.getByRole('button', { name: /Repetir recorrido guiado/i }));
    expect(useSessionStore.getState().tourActive).toBe(true);

    await user.click(screen.getByRole('button', { name: /Restablecer escritorio/i }));
    expect(useWindowStore.getState().windows).toHaveLength(0);
  });

  it('todas las apps registradas en APPS_REGISTRY resuelven y renderizan sin errores', async () => {
    for (const app of APPS_REGISTRY) {
      const mod = await app.load();
      const Component = mod.default;
      const { unmount } = renderWithProviders(<Component windowId={`test-${app.id}`} />);
      expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
      unmount();
    }
    // Importa todas las apps seguidas: con el equipo ocupado, los 5 segundos por defecto no alcanzan.
  }, 20_000);
});
