/**
 * Fábrica de servidor para construir `ChatService` según el entorno.
 *
 * `createChatModel` elige el modelo y `resolveRateLimiter`, los límites de uso.
 */

import type { ChatModel } from '@/core/chat/chat-model';
import { ChatService } from '@/core/chat/chat-service';
import type { PortfolioContent } from '@/core/content/types';
import { getCloudflareBinding } from '@/infrastructure/cloudflare/bindings';
import { resolveRateLimiter } from '@/infrastructure/rate-limit/factory';
import { AnthropicChatModel } from './anthropic-chat-model';
import { FakeChatModel } from './fake-chat-model';
import { WorkersAiChatModel, type WorkersAiBinding } from './workers-ai-chat-model';

const IP_QUOTA = { maxRequests: 15, windowMs: 10 * 60 * 1000 };
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DAILY_LIMIT = 200;

/**
 * Lee el tope diario de respuestas desde `CHAT_DAILY_LIMIT`.
 *
 * @param raw  Valor de la variable de entorno.
 * @returns El tope configurado, o el valor por defecto si falta o no es un entero válido.
 */
export function parseDailyLimit(raw: string | undefined): number {
  // Un valor mal escrito daría `NaN`, y comparar contra `NaN` dejaría el gasto sin tope.
  return raw && /^\d+$/.test(raw.trim()) ? Number(raw) : DEFAULT_DAILY_LIMIT;
}

/**
 * Elige el modelo de chat.
 *
 * Guardar `ANTHROPIC_API_KEY` es una decisión explícita, por eso va antes que
 * Workers AI, que está disponible siempre en Cloudflare.
 *
 * @param ai  Binding de Workers AI, si existe.
 * @returns Anthropic si hay clave, Workers AI si hay binding, o el modelo simulado.
 */
export function createChatModel(ai: WorkersAiBinding | undefined): ChatModel {
  if (process.env.CHAT_PROVIDER === 'fake') return new FakeChatModel();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey) return new AnthropicChatModel({ apiKey, model: process.env.ANTHROPIC_MODEL });
  if (ai) return new WorkersAiChatModel({ ai, model: process.env.WORKERS_AI_MODEL });
  return new FakeChatModel();
}

/**
 * Crea un `ChatService` completamente cableado para el Route Handler `/api/chat`.
 *
 * @param content  Contenido oficial cargado desde `content/*.json`.
 * @returns Instancia de `ChatService` lista para procesar peticiones en streaming.
 */
export function createChatService(content: PortfolioContent): ChatService {
  return new ChatService({
    model: createChatModel(getCloudflareBinding<WorkersAiBinding>('AI')),
    ipLimiter: resolveRateLimiter('chat-ip', IP_QUOTA),
    dailyLimiter: resolveRateLimiter('chat-daily', {
      maxRequests: parseDailyLimit(process.env.CHAT_DAILY_LIMIT),
      windowMs: DAY_MS,
    }),
    content,
  });
}
