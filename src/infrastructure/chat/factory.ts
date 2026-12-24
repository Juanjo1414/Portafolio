/**
 * Fábrica de servidor para construir `ChatService` según las variables de entorno.
 *
 * Si `CHAT_PROVIDER === 'fake'` o falta `ANTHROPIC_API_KEY` usa `FakeChatModel`;
 * en caso contrario, el modelo real de Anthropic. Los límites de uso los elige
 * `resolveRateLimiter`.
 */

import type { ChatModel } from '@/core/chat/chat-model';
import { ChatService } from '@/core/chat/chat-service';
import type { PortfolioContent } from '@/core/content/types';
import { resolveRateLimiter } from '@/infrastructure/rate-limit/factory';
import { AnthropicChatModel } from './anthropic-chat-model';
import { FakeChatModel } from './fake-chat-model';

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
 * Elige el modelo de chat según las variables de entorno.
 *
 * @returns Modelo real si hay clave configurada; si no, el simulado.
 */
export function createChatModel(): ChatModel {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (process.env.CHAT_PROVIDER === 'fake' || !apiKey) return new FakeChatModel();
  return new AnthropicChatModel({ apiKey, model: process.env.ANTHROPIC_MODEL });
}

/**
 * Crea un `ChatService` completamente cableado para el Route Handler `/api/chat`.
 *
 * @param content  Contenido oficial cargado desde `content/*.json`.
 * @returns Instancia de `ChatService` lista para procesar peticiones en streaming.
 */
export function createChatService(content: PortfolioContent): ChatService {
  return new ChatService({
    model: createChatModel(),
    ipLimiter: resolveRateLimiter('chat-ip', IP_QUOTA),
    dailyLimiter: resolveRateLimiter('chat-daily', {
      maxRequests: parseDailyLimit(process.env.CHAT_DAILY_LIMIT),
      windowMs: DAY_MS,
    }),
    content,
  });
}
