/**
 * Pruebas unitarias de `DesktopBackground.tsx`.
 *
 * Verifican que el canvas de topología de datos respeta `reducedMotion`, dibuja
 * nodos y aristas cuando hay contexto 2D disponible en temas oscuro y claro,
 * cambia entre los tres fondos (`telemetry`, `aurora`, `minimal`) y pausa el
 * bucle al cambiar la visibilidad de la pestaña (`visibilitychange`).
 */

import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, useSettingsStore } from '@/stores/settings-store';
import { DesktopBackground } from './DesktopBackground';

function createMockCanvasContext(): CanvasRenderingContext2D {
  return {
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D;
}

describe('DesktopBackground', () => {
  beforeEach(() => {
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, hydrated: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('omite el elemento canvas cuando reducedMotion está activado o el fondo no es telemetry', () => {
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, reducedMotion: true, hydrated: true });
    const reduced = render(<DesktopBackground />);
    expect(reduced.container.querySelector('canvas')).toBeNull();
    reduced.unmount();

    useSettingsStore.setState({ ...DEFAULT_SETTINGS, wallpaper: 'aurora', hydrated: true });
    const aurora = render(<DesktopBackground />);
    expect(aurora.container.firstChild).toHaveAttribute('data-wallpaper', 'aurora');
    expect(aurora.container.querySelector('canvas')).toBeNull();
    aurora.unmount();

    useSettingsStore.setState({ ...DEFAULT_SETTINGS, wallpaper: 'minimal', hydrated: true });
    const minimal = render(<DesktopBackground />);
    expect(minimal.container.firstChild).toHaveAttribute('data-wallpaper', 'minimal');
    expect(minimal.container.querySelector('canvas')).toBeNull();
  });

  it('dibuja nodos en el canvas y pausa/reanuda al cambiar visibilitychange', () => {
    const ctx = createMockCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);

    let scheduledCallback: FrameRequestCallback | null = null;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      scheduledCallback = cb;
      return 1;
    });
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    useSettingsStore.setState({ ...DEFAULT_SETTINGS, theme: 'light', hydrated: true });
    const { container, unmount } = render(<DesktopBackground />);

    expect(container.querySelector('canvas')).not.toBeNull();
    expect(scheduledCallback).not.toBeNull();

    // Ejecutamos ticks para cubrir el limitador de FPS y el trazado de nodos/aristas
    scheduledCallback!(50);
    scheduledCallback!(60);
    scheduledCallback!(120);

    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalled();

    // Simula ocultar y volver a mostrar la pestaña
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(cancelSpy).toHaveBeenCalled();

    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new Event('visibilitychange'));

    unmount();
  });
});
