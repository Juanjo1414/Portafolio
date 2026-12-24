/**
 * Pruebas unitarias de `DesktopBackground.tsx`: qué capa pinta cada fondo y
 * cuándo titilan las luces.
 */

import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, useSettingsStore } from '@/stores/settings-store';
import { makePortfolioContent, makeProfile } from '@/test/factories';
import { PortfolioContentProvider } from '@/shared/ui/ContentProvider';
import { DesktopBackground } from './DesktopBackground';

function renderBackground(): ReturnType<typeof render> {
  const profile = makeProfile({ shortName: 'Ada' });
  return render(
    <PortfolioContentProvider content={makePortfolioContent({ profile })}>
      <DesktopBackground />
    </PortfolioContentProvider>,
  );
}

describe('DesktopBackground', () => {
  beforeEach(() => {
    useSettingsStore.setState({ ...DEFAULT_SETTINGS, hydrated: true });
  });

  it('pinta el valle por defecto, con movimiento y el nombre detrás de las montañas', () => {
    const { queryByTestId, container } = renderBackground();

    expect(queryByTestId('valley-scene')).toHaveTextContent('Ada');
    expect(container.querySelector('.valley-animated')).not.toBeNull();
  });

  it('deja la escena quieta si se reduce el movimiento', () => {
    useSettingsStore.setState({ reducedMotion: true });
    const { container } = renderBackground();

    expect(container.querySelector('.valley-animated')).toBeNull();
  });

  it.each(['aurora', 'minimal'] as const)('no dibuja el valle con el fondo %s', (wallpaper) => {
    useSettingsStore.setState({ wallpaper });
    const { queryByTestId, container } = renderBackground();

    expect(container.firstChild).toHaveAttribute('data-wallpaper', wallpaper);
    expect(queryByTestId('valley-scene')).toBeNull();
  });
});
