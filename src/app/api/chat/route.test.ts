/**
 * Pruebas de integración del Route Handler `POST /api/chat`.
 *
 * Verifica respuestas `200` (streaming con `FakeChatModel`), `400` (JSON o carga
 * inválida), `429` (rate limit) y `500` (error del modelo).
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChatServiceError } from '@/core/chat/chat-service';
import * as chatFactory from '@/infrastructure/chat/factory';
import { POST } from './route';

function makeRequest(body: unknown, ip = '198.51.100.10'): Request {
  return new Request('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'cf-connecting-ip': ip,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('POST /api/chat', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.CHAT_PROVIDER;
  });

  it('devuelve 200 en streaming con respuesta útil usando FakeChatModel', async () => {
    process.env.CHAT_PROVIDER = 'fake';
    const response = await POST(
      makeRequest({ messages: [{ role: 'user', content: '¿Qué proyectos ha hecho?' }] }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/plain');
    const text = await response.text();
    expect(text).toContain('Proyectos');
  });

  it('devuelve 400 cuando el JSON es inválido o el mensaje supera el máximo permitido', async () => {
    const badJson = await POST(makeRequest('{mal-json'));
    expect(badJson.status).toBe(400);

    const tooLong = await POST(
      makeRequest({ messages: [{ role: 'user', content: 'x'.repeat(850) }] }),
    );
    expect(tooLong.status).toBe(400);
  });

  it('devuelve 429 con Retry-After cuando el servicio reporta RATE_LIMITED', async () => {
    vi.spyOn(chatFactory, 'createChatService').mockReturnValue({
      handleMessage: vi
        .fn()
        .mockRejectedValue(new ChatServiceError('RATE_LIMITED', 'Espera un momento', 30)),
    } as unknown as ReturnType<typeof chatFactory.createChatService>);

    const response = await POST(makeRequest({ messages: [{ role: 'user', content: 'hola' }] }));
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('30');
  });

  it('devuelve 500 con mensaje amable cuando falla el proveedor del modelo', async () => {
    vi.spyOn(chatFactory, 'createChatService').mockReturnValue({
      handleMessage: vi
        .fn()
        .mockRejectedValue(new ChatServiceError('MODEL_ERROR', 'Fallo temporal')),
    } as unknown as ReturnType<typeof chatFactory.createChatService>);

    const response = await POST(makeRequest({ messages: [{ role: 'user', content: 'hola' }] }));
    expect(response.status).toBe(500);
    const data = (await response.json()) as { error: string };
    expect(data.error).toContain('Hoja de vida');
  });
});
