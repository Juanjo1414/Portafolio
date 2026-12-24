/**
 * Pruebas unitarias de `FakeChatModel`, `AnthropicChatModel`, `MemoryRateLimiter`
 * y `UpstashRateLimiter`.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRateLimiter } from '@/infrastructure/rate-limit/memory-rate-limiter';
import { UpstashRateLimiter } from '@/infrastructure/rate-limit/upstash-rate-limiter';
import { AnthropicChatModel } from './anthropic-chat-model';
import { FakeChatModel } from './fake-chat-model';

async function readAll(stream: AsyncIterable<string>): Promise<string> {
  let out = '';
  for await (const chunk of stream) {
    out += chunk;
  }
  return out;
}

describe('Infraestructura del asistente IA', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('FakeChatModel responde de forma determinista y reconoce preguntas fuera de contexto', async () => {
    const model = new FakeChatModel();

    const unknownReply = await readAll(
      model.stream({
        system: '',
        messages: [{ role: 'user', content: '¿Trabajó en Google?' }],
        maxTokens: 200,
      }),
    );
    expect(unknownReply.toLowerCase()).toContain('no tengo esa información');

    const actionReply = await readAll(
      model.stream({
        system: '',
        messages: [{ role: 'user', content: 'Muéstrame Ascua' }],
        maxTokens: 200,
      }),
    );
    expect(actionReply).toContain('[[OPEN_APP:projects:ascua-pits]]');
  });

  it('AnthropicChatModel procesa correctamente eventos SSE de streaming', async () => {
    const encoder = new TextEncoder();
    const ssePayload = [
      'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hola "}}\n',
      'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Juanjo"}}\n',
      'data: [DONE]\n',
    ].join('');

    const mockStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(ssePayload));
        controller.close();
      },
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(mockStream, { status: 200, headers: { 'content-type': 'text/event-stream' } }),
    );

    const model = new AnthropicChatModel({ apiKey: 'test-key' });
    const output = await readAll(
      model.stream({
        system: 'sys',
        messages: [{ role: 'user', content: 'hola' }],
        maxTokens: 100,
      }),
    );
    expect(output).toBe('Hola Juanjo');
  });

  it('MemoryRateLimiter bloquea cuando se supera la cuota dentro de la ventana', async () => {
    const limiter = new MemoryRateLimiter({ maxRequests: 2, windowMs: 60_000 });
    expect((await limiter.limit('ip:1')).allowed).toBe(true);
    expect((await limiter.limit('ip:1')).allowed).toBe(true);
    const blocked = await limiter.limit('ip:1');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('UpstashRateLimiter interpreta el conteo del pipeline REST', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify([{ result: 16 }, { result: 1 }]), { status: 200 }),
    );

    const limiter = new UpstashRateLimiter({
      url: 'https://redis.example.test',
      token: 'secret',
      maxRequests: 15,
      windowSeconds: 600,
    });

    const result = await limiter.limit('ip:2');
    expect(result).toEqual({ allowed: false, retryAfterSeconds: 600 });
  });
});
