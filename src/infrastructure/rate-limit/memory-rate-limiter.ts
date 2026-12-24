/**
 * Limitador de tasa en memoria (`MemoryRateLimiter`).
 *
 * Se usa en desarrollo local, pruebas unitarias y E2E, donde no existe el
 * Durable Object de Cloudflare.
 */

import {
  consumeFixedWindow,
  type FixedWindowQuota,
  type FixedWindowState,
} from '@/core/rate-limit/fixed-window';
import type { RateLimiter, RateLimitResult } from '@/core/rate-limit/rate-limiter';

/**
 * Implementación en memoria de `RateLimiter` sin dependencias externas.
 */
export class MemoryRateLimiter implements RateLimiter {
  private readonly windows = new Map<string, FixedWindowState>();

  /**
   * Construye el limitador en memoria con los límites indicados.
   *
   * @param quota  Cuota máxima por ventana y duración en milisegundos.
   */
  public constructor(private readonly quota: FixedWindowQuota) {}

  /**
   * Incrementa el contador para la clave y evalúa si la petición está permitida.
   *
   * @param key  Clave de agrupación (ej. `ip:127.0.0.1`).
   * @returns Estado de autorización y segundos de espera cuando corresponde.
   */
  public async limit(key: string): Promise<RateLimitResult> {
    const { state, result } = consumeFixedWindow(this.windows.get(key), this.quota, Date.now());
    this.windows.set(key, state);
    return result;
  }
}
