/**
 * Pruebas de componente de `WindowFrame` y `WindowLayer`.
 *
 * Verifican accesibilidad (`role="dialog"`, `aria-labelledby`), botones de
 * minimizar/maximizar/cerrar, doble clic en barra de título, atajos de teclado
 * (`Alt+W`, `Alt+M`) y carga perezosa de apps a través de `WindowLayer`.
 */

import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAppById, toWindowAppSpec } from '@/config/apps';
import type { WindowState } from '@/core/window-manager/types';
import { useWindowStore } from '@/stores/window-store';
import { renderWithProviders } from '@/test/render';
import { WindowFrame } from './WindowFrame';
import { WindowLayer } from './WindowLayer';

const SAMPLE_WINDOW: WindowState = {
  id: 'about-1',
  appId: 'about',
  title: 'Sobre mí',
  position: { x: 100, y: 80 },
  size: { width: 700, height: 500 },
  minSize: { width: 420, height: 340 },
  zIndex: 10,
  status: 'normal',
};

describe('WindowFrame', () => {
  it('renderiza un diálogo no modal accesible y dispara minimizar, maximizar y cerrar', async () => {
    const user = userEvent.setup();
    const onFocus = vi.fn();
    const onMinimize = vi.fn();
    const onToggleMaximize = vi.fn();
    const onClose = vi.fn();
    const onMove = vi.fn();
    const onResize = vi.fn();

    renderWithProviders(
      <WindowFrame
        win={SAMPLE_WINDOW}
        icon="user"
        isFocused={true}
        disableMotion={true}
        onFocus={onFocus}
        onMinimize={onMinimize}
        onToggleMaximize={onToggleMaximize}
        onClose={onClose}
        onMove={onMove}
        onResize={onResize}
      >
        <p>Contenido de ejemplo</p>
      </WindowFrame>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Sobre mí' });
    expect(dialog).toHaveAttribute('aria-modal', 'false');
    expect(screen.getByText('Contenido de ejemplo')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Minimizar Sobre mí/i }));
    expect(onMinimize).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Agrandar Sobre mí/i }));
    expect(onToggleMaximize).toHaveBeenCalledTimes(1);

    await user.dblClick(screen.getByTestId('window-titlebar-about'));
    expect(onToggleMaximize).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: /Cerrar Sobre mí/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('oculta el tirador de redimensionamiento y muestra el botón Tamaño normal cuando está maximizada', () => {
    renderWithProviders(
      <WindowFrame
        win={{ ...SAMPLE_WINDOW, status: 'maximized' }}
        icon="user"
        isFocused={true}
        disableMotion={true}
        onFocus={vi.fn()}
        onMinimize={vi.fn()}
        onToggleMaximize={vi.fn()}
        onClose={vi.fn()}
        onMove={vi.fn()}
        onResize={vi.fn()}
      >
        <p>Maximizada</p>
      </WindowFrame>,
    );

    expect(screen.getByRole('button', { name: /Tamaño normal Sobre mí/i })).toBeInTheDocument();
    expect(screen.queryByTestId('window-resize-about')).not.toBeInTheDocument();
  });

  it('oculta el tirador y amplía botones a 44 px cuando disableResize está activo en tablet', () => {
    renderWithProviders(
      <WindowFrame
        win={SAMPLE_WINDOW}
        icon="user"
        isFocused={true}
        disableMotion={true}
        disableResize={true}
        onFocus={vi.fn()}
        onMinimize={vi.fn()}
        onToggleMaximize={vi.fn()}
        onClose={vi.fn()}
        onMove={vi.fn()}
        onResize={vi.fn()}
      >
        <p>Modo tablet</p>
      </WindowFrame>,
    );

    expect(screen.queryByTestId('window-resize-about')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cerrar Sobre mí/i })).toHaveClass('h-11', 'w-11');
  });
});

describe('WindowLayer', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
  });

  const LAZY_APP_TIMEOUT_MS = 10_000;

  it('carga perezosamente una app abierta y responde a los botones y atajos de teclado', async () => {
    const user = userEvent.setup();
    const about = getAppById('about')!;
    useWindowStore.getState().openApp(toWindowAppSpec(about));

    renderWithProviders(<WindowLayer />);

    const dialog = await screen.findByRole('dialog', { name: 'Sobre mí' });
    expect(dialog).toBeInTheDocument();

    // Verifica que el contenido perezoso de AboutApp se montó dentro de Suspense con datos de factories.
    // La primera carga compila la app al vuelo y, con el equipo ocupado, supera el segundo que se espera por defecto.
    expect(
      await screen.findByRole(
        'heading',
        { level: 2, name: 'Ada Lovelace' },
        { timeout: LAZY_APP_TIMEOUT_MS },
      ),
    ).toBeInTheDocument();

    // Alt+M minimiza la ventana enfocada
    await user.keyboard('{Alt>}m{/Alt}');
    // La ventana sale con una animación corta antes de desaparecer.
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Sobre mí' })).not.toBeInTheDocument(),
    );

    // Restaurar y cerrar con Alt+W
    const winId = useWindowStore.getState().windows[0]!.id;
    useWindowStore.getState().focusWindow(winId);
    expect(await screen.findByRole('dialog', { name: 'Sobre mí' })).toBeInTheDocument();

    await user.keyboard('{Alt>}w{/Alt}');
    expect(useWindowStore.getState().windows).toHaveLength(0);
  }, 20_000);

  it('conserva lo que se escribió en una ventana al minimizarla y restaurarla', async () => {
    const user = userEvent.setup();
    useWindowStore.getState().openApp(toWindowAppSpec(getAppById('contact')!));
    renderWithProviders(<WindowLayer />);

    const field = await screen.findByRole(
      'textbox',
      { name: 'Mensaje' },
      { timeout: LAZY_APP_TIMEOUT_MS },
    );
    await user.type(field, 'Hola Juan');

    const { id } = useWindowStore.getState().windows[0]!;
    act(() => useWindowStore.getState().minimizeWindow(id));
    await waitFor(() =>
      expect(screen.queryByRole('textbox', { name: 'Mensaje' })).not.toBeInTheDocument(),
    );

    act(() => useWindowStore.getState().focusWindow(id));
    expect(await screen.findByRole('textbox', { name: 'Mensaje' })).toHaveValue('Hola Juan');
    expect(screen.getByTestId('window-contact')).toHaveFocus();
  }, 20_000);

  it('traduce el título de una ventana abierta al cambiar de idioma', async () => {
    useWindowStore.getState().openApp(toWindowAppSpec(getAppById('about')!, 'es'));
    renderWithProviders(<WindowLayer />, { locale: 'en' });
    expect(await screen.findByRole('dialog', { name: 'About me' })).toBeInTheDocument();
  });
});
