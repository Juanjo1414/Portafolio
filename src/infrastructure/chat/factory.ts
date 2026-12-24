/**
 * Fábrica de servidor para construir `ChatService` según las variables de entorno.
 *
 * Actúa como *composition root* de la infraestructura de chat:
 * - Si `CHAT_PROVIDER === 'fake'` o falta `ANTHROPIC_API_KEY`, usa `FakeChatModel`.
 * - Si existen credenciales de Upstash, usa `UpstashRateLimiter`; en caso contrario,
 *   usa `MemoryRateLimiter` (compartido en el proceso del servidor).
 */

import { ChatService } from '@/core/chat/chat-service';
import type { RateLimiter } from '@/core/chat/rate-limiter';
import type { PortfolioContent } from '@/core/content/types';
import { MemoryRateLimiter } from '@/infrastructure/rate-limit/memory-rate-limiter';
import { UpstashRateLimiter } from '@/infrastructure/rate-limit/upstash-rate-limiter';
import { AnthropicChatModel } from './anthropic-chat-model';
import { FakeChatModel } from './fake-chat-model';

const IP_LIMIT_MAX = 15;
const IP_LIMIT_WINDOW_SECONDS = 600; // 10 minutos
const DEFAULT_DAILY_LIMIT = 200;
const DAY_WINDOW_SECONDS = 86_400;

const sharedIpMemoryLimiter = new MemoryRateLimiter({
  maxRequests: IP_LIMIT_MAX,
  windowMs: IP_LIMIT_WINDOW_SECONDS * 1000,
});

const sharedDailyMemoryLimiter = new MemoryRateLimiter({
  maxRequests: Number(process.env.CHAT_DAILY_LIMIT ?? DEFAULT_DAILY_LIMIT),
  windowMs: DAY_WINDOW_SECONDS * 1000,
});

/**
 * Construye un `RateLimiter` usando Upstash si está configurado, o memoria como respaldo.
 *
 * @param maxRequests    Peticiones permitidas por ventana.
 * @param windowSeconds  Duración de la ventana en segundos.
 * @param fallback       Limitador en memoria compartido para desarrollo/pruebas.
 * @returns Instancia lista de `RateLimiter`.
 */
export function resolveRateLimiter(
  maxRequests: number,
  windowSeconds: number,
  fallback: RateLimiter,
): RateLimiter {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return new UpstashRateLimiter({ url, token, maxRequests, windowSeconds });
  }
  return fallback;
}

/**
 * Crea un `ChatService` completamente cableado para el Route Handler `/api/chat`.
 *
 * @param content  Contenido oficial cargado desde `content/*.json`.
 * @returns Instancia de `ChatService` lista para procesar peticiones en streaming.
 */
export function createChatService(content: PortfolioContent): ChatService {
  const useFake = process.env.CHAT_PROVIDER === 'fake' || !process.env.ANTHROPIC_API_KEY;
  const model = useFake
    ? new FakeChatModel()
    : new AnthropicChatModel({
        apiKey: process.env.ANTHROPIC_API_KEY as string,
        model: process.env.ANTHROPIC_MODEL,
      });

  const dailyLimit = Number(process.env.CHAT_DAILY_LIMIT ?? DEFAULT_DAILY_LIMIT);

  return new ChatService({
    model,
    ipLimiter: resolveRateLimiter(IP_LIMIT_MAX, IP_LIMIT_WINDOW_SECONDS, sharedIpMemoryLimiter),
    dailyLimiter: resolveRateLimiter(dailyLimit, DAY_WINDOW_SECONDS, sharedDailyMemoryLimiter),
    content,
  });
}
