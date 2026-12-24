/**
 * Pruebas unitarias de `CvDocument` y `PrintCvButton`.
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makePortfolioContent } from '@/test/factories';
import { CvDocument } from './CvDocument';
import { PrintCvButton } from './PrintCvButton';

describe('CvDocument', () => {
  it('renderiza las secciones principales del currículum en español e inglés', () => {
    const content = makePortfolioContent();
    const { rerender } = render(<CvDocument content={content} locale="es" />);

    expect(screen.getByRole('heading', { level: 1, name: content.profile.fullName })).toBeVisible();
    expect(screen.getByText('Perfil profesional')).toBeVisible();
    expect(screen.getByText('Proyectos destacados')).toBeVisible();

    rerender(<CvDocument content={content} locale="en" />);
    expect(screen.getByText('Professional summary')).toBeVisible();
    expect(screen.getByText('Featured projects')).toBeVisible();
  });

  it('PrintCvButton llama a window.print al hacer clic', async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => undefined);

    render(<PrintCvButton label="Imprimir" />);
    await user.click(screen.getByRole('button', { name: 'Imprimir' }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    printSpy.mockRestore();
  });
});
