/**
 * Durable Object que guarda el contador de una sola clave (una IP o un día).
 *
 * Cloudflare garantiza que cada clave tiene un único objeto en el mundo y que
 * sus llamadas se atienden en orden, por eso el conteo es exacto. Lo usa la app
 * a través de `src/infrastructure/rate-limit/durable-object-rate-limiter.ts`.
 */

import { DurableObject } from 'cloudflare:workers';
import {
  consumeFixedWindow,
  type FixedWindowQuota,
  type FixedWindowState,
} from '../src/core/rate-limit/fixed-window';
import type { RateLimitResult } from '../src/core/rate-limit/rate-limiter';

const STATE_KEY = 'window';

/** Contador persistente de peticiones por ventana de tiempo. */
export class RateLimitCounter extends DurableObject {
  /**
   * Consume una petición de la cuota.
   *
   * @param quota  Máximo de peticiones y duración de la ventana.
   * @returns Si la petición se permite y, si no, cuánto esperar.
   */
  public async consume(quota: FixedWindowQuota): Promise<RateLimitResult> {
    const previous = await this.ctx.storage.get<FixedWindowState>(STATE_KEY);
    const { state, result } = consumeFixedWindow(previous, quota, Date.now());
    if (result.allowed) {
      await this.ctx.storage.put(STATE_KEY, state);
      if (state.resetAt !== previous?.resetAt) await this.ctx.storage.setAlarm(state.resetAt);
    }
    return result;
  }

  /** Borra el contador al terminar la ventana, para no conservar datos de las visitas. */
  public override async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}
