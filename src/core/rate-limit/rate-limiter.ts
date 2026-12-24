/**
 * Contrato abstracto para limitadores de tasa (`RateLimiter`).
 *
 * Permite proteger `/api/chat` y `/api/contact` con un contador distribuido en
 * producción o con uno en memoria en desarrollo y pruebas, sin cambiar la
 * lógica del dominio.
 */

/** Resultado retornado por un limitador de peticiones. */
export interface RateLimitResult {
  /** `true` si la petición está permitida; `false` si excedió la cuota. */
  allowed: boolean;
  /** Segundos sugeridos para reintentar cuando `allowed` es `false`. */
  retryAfterSeconds?: number;
}

/** Contrato mínimo para cualquier estrategia de rate limiting. */
export interface RateLimiter {
  /**
   * Evalúa si una clave (IP, día global, etc.) puede consumir una petición más.
   *
   * @param key  Identificador de la cuota (por ejemplo `ip:127.0.0.1` o `daily:2026-12-23`).
   * @returns Si se permite o no y cuántos segundos esperar si fue bloqueada.
   */
  limit(key: string): Promise<RateLimitResult>;
}
