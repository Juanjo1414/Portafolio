/**
 * Pruebas unitarias de los modelos de chat y de la configuración de sus límites.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChatQuotaExceededError } from '@/core/chat/chat-model';
import { AnthropicChatModel } from './anthropic-chat-model';
import { createChatModel, parseDailyLimit } from './factory';
import { FakeChatModel } from './fake-chat-model';
import { WorkersAiChatModel, type WorkersAiBinding } from './workers-ai-chat-model';

async function readAll(stream: AsyncIterable<string>): Promise<string> {
  let out = '';
  for await (const chunk of stream) {
    out += chunk;
  }
  return out;
}

/** Binding de Workers AI que responde siempre con los mismos bytes. */
function makeAiBinding(payload: string) {
  return { run: vi.fn<WorkersAiBinding['run']>(async () => new Response(payload).body) };
}

const QUESTION = {
  system: 'sys',
  messages: [{ role: 'user' as const, content: 'hola' }],
  maxTokens: 100,
};

describe('Infraestructura del asistente IA', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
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

  it('WorkersAiChatModel entrega solo el texto visible, aunque el último evento no traiga salto', async () => {
    const ai = makeAiBinding(
      [
        'data: {"choices":[{"delta":{"role":"assistant","content":""}}]}\n\n',
        'data: {"choices":[{"delta":{"reasoning_content":"pienso"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"¡Hola "}}]}\n\n',
        'data: {"choices":[],"usage":{"neurons":1}}\n\n',
        'data: {"choices":[{"delta":{"content":"Juanjo!"}}]}',
      ].join(''),
    );

    expect(await readAll(new WorkersAiChatModel({ ai }).stream(QUESTION))).toBe('¡Hola Juanjo!');
  });

  it('WorkersAiChatModel envía las instrucciones, el tope y la cancelación, sin razonamiento', async () => {
    const ai = makeAiBinding('data: [DONE]\n');
    const { signal } = new AbortController();

    await readAll(new WorkersAiChatModel({ ai, model: '' }).stream({ ...QUESTION, signal }));

    expect(ai.run).toHaveBeenCalledWith(
      '@cf/google/gemma-4-26b-a4b-it',
      {
        messages: [{ role: 'system', content: 'sys' }, ...QUESTION.messages],
        max_completion_tokens: 100,
        stream: true,
        chat_template_kwargs: { enable_thinking: false },
      },
      { signal },
    );
  });

  it('WorkersAiChatModel distingue el cupo diario agotado de otros fallos', async () => {
    const failWith = (message: string) =>
      readAll(
        new WorkersAiChatModel({
          ai: { run: () => Promise.reject(new Error(message)) },
        }).stream(QUESTION),
      );

    await expect(
      failWith('3036: You have used up your daily free allocation of 10,000 neurons.'),
    ).rejects.toBeInstanceOf(ChatQuotaExceededError);
    await expect(failWith('3040: Capacity temporarily exceeded')).rejects.not.toBeInstanceOf(
      ChatQuotaExceededError,
    );
  });

  it('WorkersAiChatModel avisa si la respuesta falla después de haber empezado', async () => {
    const ai = makeAiBinding(
      'data: {"choices":[{"delta":{"content":"Hola"}}]}\ndata: {"error":{"message":"boom"}}\n',
    );

    await expect(readAll(new WorkersAiChatModel({ ai }).stream(QUESTION))).rejects.toThrow(
      'Workers AI',
    );
  });

  it('WorkersAiChatModel detiene la generación si quien lee se va antes de terminar', async () => {
    const cancel = vi.fn();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode('data: {"choices":[{"delta":{"content":"Hola"}}]}\n'),
        );
      },
      cancel,
    });

    for await (const chunk of new WorkersAiChatModel({ ai: { run: async () => body } }).stream(
      QUESTION,
    )) {
      expect(chunk).toBe('Hola');
      break;
    }

    expect(cancel).toHaveBeenCalled();
  });

  it('elige el modelo según lo que haya configurado', () => {
    const ai = makeAiBinding('');
    vi.stubEnv('CHAT_PROVIDER', '');
    vi.stubEnv('ANTHROPIC_API_KEY', '');
    expect(createChatModel(undefined)).toBeInstanceOf(FakeChatModel);
    expect(createChatModel(ai)).toBeInstanceOf(WorkersAiChatModel);

    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
    expect(createChatModel(ai)).toBeInstanceOf(AnthropicChatModel);

    vi.stubEnv('CHAT_PROVIDER', 'fake');
    expect(createChatModel(ai)).toBeInstanceOf(FakeChatModel);
  });
});
