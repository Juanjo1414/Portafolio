/**
 * Cálculo puro de una cuota por ventana fija de tiempo.
 *
 * Es la regla que comparten el limitador en memoria (desarrollo) y el Durable
 * Object de Cloudflare (producción): cada uno guarda el estado donde le toca,
 * pero los dos cuentan igual.
 */

import type { RateLimitResult } from './rate-limiter';

/** Estado de una cuota: cuántas peticiones van y cuándo vuelve a cero. */
export interface FixedWindowState {
  /** Peticiones consumidas dentro de la ventana actual. */
  count: number;
  /** Momento (en milisegundos desde 1970) en que la ventana se reinicia. */
  resetAt: number;
}

/** Tamaño de la cuota. */
export interface FixedWindowQuota {
  /** Máximo de peticiones permitidas dentro de cada ventana. */
  maxRequests: number;
  /** Duración de la ventana en milisegundos. */
  windowMs: number;
}

/**
 * Intenta consumir una petición de la cuota.
 *
 * @param state  Estado guardado, o `undefined` si la clave es nueva.
 * @param quota  Máximo de peticiones y duración de la ventana.
 * @param now    Momento actual en milisegundos.
 * @returns El estado que hay que guardar y la decisión para esta petición.
 */
export function consumeFixedWindow(
  state: FixedWindowState | undefined,
  quota: FixedWindowQuota,
  now: number,
): { state: FixedWindowState; result: RateLimitResult } {
  const current =
    state && now < state.resetAt ? state : { count: 0, resetAt: now + quota.windowMs };

  if (current.count >= quota.maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { state: current, result: { allowed: false, retryAfterSeconds } };
  }

  return { state: { ...current, count: current.count + 1 }, result: { allowed: true } };
}
