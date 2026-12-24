/**
 * Pruebas de componente de `BootScreen.tsx`.
 */

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { BootScreen } from './BootScreen';

describe('BootScreen', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('muestra la barra de progreso y permite saltar el arranque con un clic', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    renderWithProviders(<BootScreen onComplete={onComplete} durationMs={5000} />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Saltar' }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('completa automáticamente tras transcurrir durationMs', () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    renderWithProviders(<BootScreen onComplete={onComplete} durationMs={300} />);

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('termina de inmediato cuando prefers-reduced-motion está activo', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const onComplete = vi.fn();
    renderWithProviders(<BootScreen onComplete={onComplete} durationMs={5000} />);

    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
