/**
 * Pruebas unitarias de `ChatService` usando modelos y limitadores falsos.
 */

import { describe, expect, it } from 'vitest';
import { makePortfolioContent } from '@/test/factories';
import { ChatQuotaExceededError, type ChatModel } from './chat-model';
import { ChatService, ChatServiceError } from './chat-service';
import type { RateLimiter } from '@/core/rate-limit/rate-limiter';
import { MAX_CHAT_HISTORY, MAX_CHAT_MESSAGE_LENGTH } from './validation';

function makeFakeModel(chunks: string[], shouldThrow = false): ChatModel {
  return {
    stream() {
      if (shouldThrow) {
        throw new Error('upstream failure');
      }
      return (async function* () {
        for (const chunk of chunks) {
          yield chunk;
        }
      })();
    },
  };
}

function makeLimiter(allowed: boolean, retryAfterSeconds?: number): RateLimiter {
  return {
    async limit() {
      return { allowed, retryAfterSeconds };
    },
  };
}

async function collectStream(stream: AsyncIterable<string>): Promise<string> {
  let result = '';
  for await (const chunk of stream) {
    result += chunk;
  }
  return result;
}

describe('ChatService', () => {
  it('valida la entrada y transmite la respuesta en streaming cuando los límites permiten', async () => {
    const service = new ChatService({
      model: makeFakeModel(['Hola ', 'mundo']),
      ipLimiter: makeLimiter(true),
      dailyLimiter: makeLimiter(true),
      content: makePortfolioContent(),
    });

    const stream = await service.handleMessage(
      { messages: [{ role: 'user', content: '¿Qué proyectos ha hecho?' }] },
      '127.0.0.1',
    );
    expect(await collectStream(stream)).toBe('Hola mundo');
  });

  it('rechaza mensajes demasiado largos, historial excesivo o roles inválidos', async () => {
    const service = new ChatService({
      model: makeFakeModel(['ok']),
      ipLimiter: makeLimiter(true),
      dailyLimiter: makeLimiter(true),
      content: makePortfolioContent(),
    });

    await expect(
      service.handleMessage(
        { messages: [{ role: 'user', content: 'a'.repeat(MAX_CHAT_MESSAGE_LENGTH + 1) }] },
        '127.0.0.1',
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });

    const tooMany = Array.from({ length: MAX_CHAT_HISTORY + 1 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: 'mensaje',
    }));
    await expect(service.handleMessage({ messages: tooMany }, '127.0.0.1')).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    });

    await expect(
      service.handleMessage(
        { messages: [{ role: 'assistant', content: 'fuera de orden' }] },
        '127.0.0.1',
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('devuelve RATE_LIMITED cuando se excede la cuota por IP', async () => {
    const service = new ChatService({
      model: makeFakeModel(['ok']),
      ipLimiter: makeLimiter(false, 45),
      dailyLimiter: makeLimiter(true),
      content: makePortfolioContent(),
    });

    try {
      await service.handleMessage({ messages: [{ role: 'user', content: 'hola' }] }, '10.0.0.2');
      expect.fail('Debió lanzar ChatServiceError');
    } catch (error) {
      expect(error).toBeInstanceOf(ChatServiceError);
      expect((error as ChatServiceError).code).toBe('RATE_LIMITED');
      expect((error as ChatServiceError).retryAfterSeconds).toBe(45);
    }
  });

  it('devuelve DAILY_LIMIT_REACHED cuando se agota el tope diario global', async () => {
    const service = new ChatService({
      model: makeFakeModel(['ok']),
      ipLimiter: makeLimiter(true),
      dailyLimiter: makeLimiter(false, 3600),
      content: makePortfolioContent(),
    });

    await expect(
      service.handleMessage({ messages: [{ role: 'user', content: 'hola' }] }, '10.0.0.2'),
    ).rejects.toMatchObject({ code: 'DAILY_LIMIT_REACHED' });
  });

  it('traduce fallos del modelo a MODEL_ERROR sin filtrar detalles internos', async () => {
    const service = new ChatService({
      model: makeFakeModel([], true),
      ipLimiter: makeLimiter(true),
      dailyLimiter: makeLimiter(true),
      content: makePortfolioContent(),
    });

    await expect(
      service.handleMessage({ messages: [{ role: 'user', content: 'hola' }] }, '10.0.0.2'),
    ).rejects.toMatchObject({ code: 'MODEL_ERROR' });
  });

  it('detecta un fallo que ocurre al empezar a generar, antes de responder', async () => {
    const service = new ChatService({
      model: {
        async *stream() {
          throw new Error('401');
        },
      },
      ipLimiter: makeLimiter(true),
      dailyLimiter: makeLimiter(true),
      content: makePortfolioContent(),
    });

    await expect(
      service.handleMessage({ messages: [{ role: 'user', content: 'hola' }] }, '10.0.0.2'),
    ).rejects.toMatchObject({ code: 'MODEL_ERROR' });
  });

  it('avisa que se alcanzó el límite diario si el proveedor agotó su cupo', async () => {
    const service = new ChatService({
      model: {
        async *stream() {
          throw new ChatQuotaExceededError();
        },
      },
      ipLimiter: makeLimiter(true),
      dailyLimiter: makeLimiter(true),
      content: makePortfolioContent(),
    });

    await expect(
      service.handleMessage({ messages: [{ role: 'user', content: 'hola' }] }, '10.0.0.2'),
    ).rejects.toMatchObject({ code: 'DAILY_LIMIT_REACHED', retryAfterSeconds: 3600 });
  });
});
