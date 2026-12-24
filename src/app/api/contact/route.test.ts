/**
 * Pruebas de integración del Route Handler opcional `POST /api/contact`.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

function makeRequest(body: unknown, ip = '203.0.113.5'): Request {
  return new Request('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip },
    body: JSON.stringify(body),
  });
}

describe('POST /api/contact', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.RESEND_API_KEY;
    delete process.env.CONTACT_TO_EMAIL;
  });

  it('devuelve 400 cuando los campos no pasan la validación Zod', async () => {
    const res = await POST(makeRequest({ name: 'A', email: 'malo', message: 'corto' }));
    expect(res.status).toBe(400);
  });

  it('ignora silenciosamente bots que llenan el honeypot oculto', async () => {
    const res = await POST(
      makeRequest({
        name: 'Bot',
        email: 'bot@example.com',
        message: 'Mensaje spam suficientemente largo',
        website: 'https://spam.invalid',
      }),
    );
    expect(res.status).toBe(200);
  });

  it('devuelve 503 amable cuando no hay credenciales de Resend configuradas', async () => {
    const res = await POST(
      makeRequest({
        name: 'Ana Pérez',
        email: 'ana@example.com',
        message: 'Hola Juan, me interesa conversar sobre una práctica.',
      }),
    );
    expect(res.status).toBe(503);
  });

  it('envía el mensaje con Resend cuando existen credenciales', async () => {
    process.env.RESEND_API_KEY = 're_test_123';
    process.env.CONTACT_TO_EMAIL = 'destino@example.com';
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }));

    const res = await POST(
      makeRequest(
        {
          name: 'Ana Pérez',
          email: 'ana@example.com',
          message: 'Hola Juan, me interesa conversar sobre una práctica.',
        },
        '203.0.113.99',
      ),
    );
    expect(res.status).toBe(200);
  });
});
