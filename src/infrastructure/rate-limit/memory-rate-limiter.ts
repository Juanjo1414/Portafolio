/**
 * Limitador de tasa en memoria (`MemoryRateLimiter`).
 *
 * Útil para desarrollo local, pruebas unitarias y E2E cuando no se han
 * configurado credenciales de Upstash Redis.
 */

import type { RateLimiter, RateLimitResult } from '@/core/chat/rate-limiter';

interface Bucket {
  count: number;
  resetAt: number;
}

/** Opciones de ventana deslizante fija para `MemoryRateLimiter`. */
export interface MemoryRateLimiterOptions {
  /** Máximo de peticiones permitidas dentro de cada ventana. */
  maxRequests: number;
  /** Duración de la ventana en milisegundos. */
  windowMs: number;
}

/**
 * Implementación en memoria de `RateLimiter` sin dependencias externas.
 */
export class MemoryRateLimiter implements RateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly buckets = new Map<string, Bucket>();

  /**
   * Construye el limitador en memoria con los límites indicados.
   *
   * @param options  Cuota máxima por ventana y duración en milisegundos.
   */
  public constructor(options: MemoryRateLimiterOptions) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
  }

  /**
   * Incrementa el contador para la clave y evalúa si la petición está permitida.
   *
   * @param key  Clave de agrupación (ej. `ip:127.0.0.1`).
   * @returns Estado de autorización y segundos de espera cuando corresponde.
   */
  public async limit(key: string): Promise<RateLimitResult> {
    const now = Date.now();
    const existing = this.buckets.get(key);

    if (!existing || now >= existing.resetAt) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true };
    }

    if (existing.count >= this.maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      return { allowed: false, retryAfterSeconds };
    }

    existing.count += 1;
    return { allowed: true };
  }
}
