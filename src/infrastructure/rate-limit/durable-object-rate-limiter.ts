/**
 * Limitador de tasa distribuido sobre un Durable Object de Cloudflare.
 *
 * Cada clave vive en un solo objeto en todo el mundo, así que el conteo es
 * exacto aunque Cloudflare atienda las peticiones desde muchos servidores. El
 * contador en sí está en `worker/rate-limit-counter.ts`.
 */

import type { FixedWindowQuota } from '@/core/rate-limit/fixed-window';
import type { RateLimiter, RateLimitResult } from '@/core/rate-limit/rate-limiter';

/** Segundos de espera sugeridos cuando el contador no responde. */
const UNAVAILABLE_RETRY_SECONDS = 60;

/** Parte del Durable Object que usa la aplicación. */
export interface RateLimitCounterStub {
  /** Consume una petición de la cuota y devuelve la decisión. */
  consume(quota: FixedWindowQuota): Promise<RateLimitResult>;
}

/** Parte del binding `RATE_LIMITER` que usa la aplicación. */
export interface RateLimitNamespace {
  /** Obtiene el contador asociado a una clave. */
  getByName(name: string): RateLimitCounterStub;
}

/**
 * Implementación de `RateLimiter` respaldada por Durable Objects.
 */
export class DurableObjectRateLimiter implements RateLimiter {
  /**
   * Crea el limitador para una cuota concreta.
   *
   * @param namespace  Binding `RATE_LIMITER` declarado en `wrangler.jsonc`.
   * @param quota      Cuota máxima por ventana y duración en milisegundos.
   */
  public constructor(
    private readonly namespace: RateLimitNamespace,
    private readonly quota: FixedWindowQuota,
  ) {}

  /**
   * Consume una petición de la cuota de la clave.
   *
   * Si el contador falla se rechaza la petición: es preferible que el asistente
   * no responda un momento a que alguien gaste créditos sin límite.
   *
   * @param key  Clave de agrupación (ej. `ip:127.0.0.1`).
   * @returns Estado de autorización y segundos de espera cuando corresponde.
   */
  public async limit(key: string): Promise<RateLimitResult> {
    try {
      return await this.namespace.getByName(key).consume(this.quota);
    } catch (error) {
      console.error('El contador de límites no respondió', error);
      return { allowed: false, retryAfterSeconds: UNAVAILABLE_RETRY_SECONDS };
    }
  }
}
