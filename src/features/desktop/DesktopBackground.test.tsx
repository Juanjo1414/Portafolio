/**
 * Pruebas unitarias de `DesktopBackground.tsx`: qué capa pinta cada fondo y
 * cuándo titilan las luces.
 */

import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, useSettingsStore } from '@/stores/settings-store';
import { DesktopBackground } from './DesktopBackground';

describe('DesktopBackground', () => {
  beforeEach(() => {
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, hydrated: true });
  });

  it('pinta el valle por defecto, con luces que titilan', () => {
    const { queryByTestId, container } = render(<DesktopBackground />);

    expect(queryByTestId('valley-scene')).not.toBeNull();
    expect(container.querySelector('.valley-twinkle')).not.toBeNull();
  });

  it('deja las luces quietas si se reduce el movimiento', () => {
    useSettingsStore.setState({ reducedMotion: true });
    const { container } = render(<DesktopBackground />);

    expect(container.querySelector('.valley-twinkle')).toBeNull();
  });

  it.each(['aurora', 'minimal'] as const)('no dibuja el valle con el fondo %s', (wallpaper) => {
    useSettingsStore.setState({ wallpaper });
    const { queryByTestId, container } = render(<DesktopBackground />);

    expect(container.firstChild).toHaveAttribute('data-wallpaper', wallpaper);
    expect(queryByTestId('valley-scene')).toBeNull();
  });
});
