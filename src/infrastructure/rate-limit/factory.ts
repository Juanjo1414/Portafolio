/**
 * Elige el limitador de tasa según el entorno.
 *
 * En Cloudflare usa el binding `RATE_LIMITER` (conteo global); en desarrollo,
 * pruebas y `next start` no hay binding y se cuenta en la memoria del proceso.
 */

import { getCloudflareContext } from '@opennextjs/cloudflare';
import type { FixedWindowQuota } from '@/core/rate-limit/fixed-window';
import type { RateLimiter } from '@/core/rate-limit/rate-limiter';
import { DurableObjectRateLimiter, type RateLimitNamespace } from './durable-object-rate-limiter';
import { MemoryRateLimiter } from './memory-rate-limiter';

/** Limitadores en memoria ya creados: deben sobrevivir entre peticiones para poder contar. */
const memoryLimiters = new Map<string, MemoryRateLimiter>();

function getRateLimitNamespace(): RateLimitNamespace | undefined {
  try {
    const env = getCloudflareContext().env as { RATE_LIMITER?: RateLimitNamespace };
    return env.RATE_LIMITER;
  } catch {
    // Fuera de Cloudflare el contexto no existe y la función lanza un error esperado.
    return undefined;
  }
}

/**
 * Devuelve el limitador adecuado para una cuota.
 *
 * @param name   Nombre de la cuota (ej. `chat-ip`); separa los contadores en memoria.
 * @param quota  Cuota máxima por ventana y duración en milisegundos.
 * @returns Limitador distribuido en Cloudflare o en memoria en los demás entornos.
 */
export function resolveRateLimiter(name: string, quota: FixedWindowQuota): RateLimiter {
  const namespace = getRateLimitNamespace();
  if (namespace) return new DurableObjectRateLimiter(namespace, quota);

  const existing = memoryLimiters.get(name);
  if (existing) return existing;
  const limiter = new MemoryRateLimiter(quota);
  memoryLimiters.set(name, limiter);
  return limiter;
}
