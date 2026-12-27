/**
 * Pruebas de componente de la app `AssistantApp` y `SafeMarkdown`.
 */

import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWindowStore } from '@/stores/window-store';
import { renderWithProviders } from '@/test/render';
import AssistantApp from './index';
import { SafeMarkdown } from './SafeMarkdown';

function makeTextStreamResponse(text: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
  return new Response(stream, { status: 200, headers: { 'content-type': 'text/plain' } });
}

describe('AssistantApp', () => {
  beforeEach(() => {
    useWindowStore.getState().resetDesktop();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra chips sugeridos, transmite la respuesta y ejecuta la acción OPEN_APP', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      makeTextStreamResponse('Claro, abriendo **Proyectos**. [[OPEN_APP:projects:ascua]]'),
    );

    renderWithProviders(<AssistantApp />);

    await user.click(screen.getByRole('button', { name: '¿Qué proyectos ha hecho?' }));

    await waitFor(() => {
      expect(screen.getByTestId('assistant-message-assistant')).toHaveTextContent(
        'Claro, abriendo Proyectos.',
      );
    });
    expect(screen.getByTestId('assistant-message-assistant').textContent).not.toContain('OPEN_APP');
    expect(useWindowStore.getState().windows.some((w) => w.appId === 'projects')).toBe(true);
  });

  it('muestra un error claro cuando el mensaje supera los 800 caracteres sin llamar a la API', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    renderWithProviders(<AssistantApp />);

    const input = screen.getByRole('textbox', { name: 'Escribe tu pregunta' });
    await user.click(input);
    await user.paste('a'.repeat(810));
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(screen.getByTestId('assistant-error')).toBeVisible();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('SafeMarkdown renderiza código en línea y listas sin interpretar HTML crudo', () => {
    renderWithProviders(
      <SafeMarkdown content={'Hola **mundo**\n- Item `ts`\n<script>alert(1)</script>'} />,
    );

    expect(screen.getByText('mundo').tagName).toBe('STRONG');
    expect(screen.getByText('ts').tagName).toBe('CODE');
    expect(screen.getByText('<script>alert(1)</script>')).toBeVisible();
  });

  it('explica en el idioma del sitio que se alcanzó el límite de preguntas', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json({ error: 'Mensaje del servidor en español' }, { status: 429 }),
    );

    renderWithProviders(<AssistantApp />, { locale: 'en' });
    await user.click(screen.getByRole('button', { name: 'What is his tech stack?' }));

    expect(await screen.findByTestId('assistant-error')).toHaveTextContent(/too many questions/i);
  });
});
