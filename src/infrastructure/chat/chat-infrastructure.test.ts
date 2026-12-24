/**
 * Pruebas unitarias de los modelos de chat y de la configuración de sus límites.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnthropicChatModel } from './anthropic-chat-model';
import { parseDailyLimit } from './factory';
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
    expect(actionReply).toContain('[[OPEN_APP:projects:ascua]]');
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

  it('AnthropicChatModel avisa si la respuesta falla después de haber empezado', async () => {
    const ssePayload = [
      'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hola "}}\n',
      'event: error\n',
      'data: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}\n',
    ].join('');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(ssePayload, { status: 200 }));

    const received: string[] = [];
    const readReply = async (): Promise<void> => {
      const stream = new AnthropicChatModel({ apiKey: 'test-key' }).stream({
        system: 'sys',
        messages: [{ role: 'user', content: 'hola' }],
        maxTokens: 100,
      });
      for await (const chunk of stream) received.push(chunk);
    };

    await expect(readReply()).rejects.toThrow('overloaded_error');
    expect(received).toEqual(['Hola ']);
  });

  it('AnthropicChatModel apaga el razonamiento y respeta la señal de cancelación', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('data: [DONE]\n', { status: 200 }));
    const { signal } = new AbortController();

    await readAll(
      new AnthropicChatModel({ apiKey: 'test-key', model: '' }).stream({
        system: 'sys',
        messages: [{ role: 'user', content: 'hola' }],
        maxTokens: 100,
        signal,
      }),
    );

    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.signal).toBe(signal);
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: 'claude-haiku-5-5',
      thinking: { type: 'disabled' },
    });
  });

  it('usa el tope diario por defecto si la variable está vacía o mal escrita', () => {
    expect(parseDailyLimit(undefined)).toBe(200);
    expect(parseDailyLimit('doscientos')).toBe(200);
    expect(parseDailyLimit('50')).toBe(50);
  });
});
