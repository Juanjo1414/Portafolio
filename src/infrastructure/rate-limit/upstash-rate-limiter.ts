/**
 * Limitador de tasa distribuido sobre Upstash Redis REST (`UpstashRateLimiter`).
 *
 * No requiere SDK externo: ejecuta un pipeline REST (`INCR` + `EXPIRE`) usando
 * `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` en el servidor.
 */

import type { RateLimiter, RateLimitResult } from '@/core/chat/rate-limiter';

/** Configuración de conexión y cuota de `UpstashRateLimiter`. */
export interface UpstashRateLimiterOptions {
  /** URL REST de la base Upstash Redis. */
  url: string;
  /** Token REST privado de Upstash. */
  token: string;
  /** Máximo de peticiones permitidas dentro de la ventana. */
  maxRequests: number;
  /** Duración de la ventana en segundos. */
  windowSeconds: number;
}

/**
 * Implementación distribuida de `RateLimiter` usando Upstash Redis REST API.
 */
export class UpstashRateLimiter implements RateLimiter {
  private readonly url: string;
  private readonly token: string;
  private readonly maxRequests: number;
  private readonly windowSeconds: number;

  /**
   * Crea el limitador conectado a Upstash Redis.
   *
   * @param options  Credenciales REST y parámetros de ventana.
   */
  public constructor(options: UpstashRateLimiterOptions) {
    this.url = options.url.replace(/\/$/, '');
    this.token = options.token;
    this.maxRequests = options.maxRequests;
    this.windowSeconds = options.windowSeconds;
  }

  /**
   * Incrementa el contador en Redis y aplica expiración en la primera petición.
   *
   * @param key  Clave de cuota (ej. `ip:1.2.3.4`).
   * @returns Resultado con autorización y `retryAfterSeconds` si fue bloqueada.
   */
  public async limit(key: string): Promise<RateLimitResult> {
    const namespacedKey = `juanjo-os:rl:${key}`;
    const response = await fetch(`${this.url}/pipeline`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', namespacedKey],
        ['EXPIRE', namespacedKey, String(this.windowSeconds), 'NX'],
      ]),
    });

    if (!response.ok) {
      // Ante un fallo transitorio de Redis permitimos la petición para no bloquear el sitio,
      // pero el error queda acotado por el tope de `max_tokens` del modelo.
      return { allowed: true };
    }

    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results[0]?.result ?? 1);

    if (count > this.maxRequests) {
      return { allowed: false, retryAfterSeconds: this.windowSeconds };
    }

    return { allowed: true };
  }
}
