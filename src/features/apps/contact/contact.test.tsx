/**
 * Pruebas de componente de la aplicación "Contacto" (`src/features/apps/contact/`).
 *
 * Verifican copia al portapapeles con anuncio accesible, respaldo cuando falla
 * el portapapeles, enlace `mailto:` y enlaces externos seguros usando factories.
 */

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { makePortfolioContent, makeProfile } from '@/test/factories';
import { renderWithProviders } from '@/test/render';
import ContactApp from './index';

describe('ContactApp', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el correo, enlace mailto y perfiles externos con rel="noopener noreferrer"', () => {
    const content = makePortfolioContent({
      profile: makeProfile({
        email: 'grace@example.com',
        links: {
          github: 'https://github.com/grace',
          linkedin: 'https://www.linkedin.com/in/grace',
          website: 'https://grace.example.com',
        },
      }),
    });

    renderWithProviders(<ContactApp />, { content });

    expect(screen.getByText('grace@example.com')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir en mi correo' })).toHaveAttribute(
      'href',
      'mailto:grace@example.com',
    );

    const githubLink = screen.getByRole('link', { name: /GitHub/i });
    expect(githubLink).toHaveAttribute('href', 'https://github.com/grace');
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');

    expect(screen.getByRole('link', { name: /Sitio web/i })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
  });

  it('copia el correo al portapapeles y muestra confirmación accesible', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderWithProviders(<ContactApp />);

    await user.click(screen.getByRole('button', { name: 'Copiar correo' }));

    expect(writeText).toHaveBeenCalledWith('ada@example.com');
    expect(screen.getByRole('status')).toHaveTextContent('¡Correo copiado!');
  });

  it('muestra un mensaje amable de respaldo si el portapapeles no está disponible', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: vi.fn().mockRejectedValue(new Error('denied')),
      },
    });

    renderWithProviders(<ContactApp />);

    await user.click(screen.getByRole('button', { name: 'Copiar correo' }));
    expect(screen.getByRole('status')).toHaveTextContent(/No se pudo copiar automáticamente/i);
  });

  it.each([
    [429, /several messages in a row/i],
    [400, /check your name/i],
    [503, /send it from your email/i],
  ])('ante un error %i lo explica en el idioma del sitio', async (status, expected) => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json({ error: 'Mensaje del servidor en español' }, { status }),
    );

    renderWithProviders(<ContactApp />, { locale: 'en' });
    await user.type(screen.getByRole('textbox', { name: 'Your name' }), 'Ana Pérez');
    await user.type(screen.getByRole('textbox', { name: 'Your email' }), 'ana@example.com');
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Hola, quiero conversar.');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findByText(expected)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('Hola, quiero conversar.');
  });

  it('no deja escribir más de lo que acepta el servidor', () => {
    renderWithProviders(<ContactApp />);
    expect(screen.getByRole('textbox', { name: 'Tu nombre' })).toHaveAttribute('maxlength', '100');
    expect(screen.getByRole('textbox', { name: 'Tu correo' })).toHaveAttribute('maxlength', '160');
    expect(screen.getByRole('textbox', { name: 'Mensaje' })).toHaveAttribute('maxlength', '2000');
  });
});
