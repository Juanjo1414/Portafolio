/**
 * Pruebas de los limitadores de tasa en memoria y sobre Durable Objects.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { DurableObjectRateLimiter } from './durable-object-rate-limiter';
import { resolveRateLimiter } from './factory';
import { MemoryRateLimiter } from './memory-rate-limiter';

const QUOTA = { maxRequests: 2, windowMs: 60_000 };

describe('Limitadores de tasa', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('MemoryRateLimiter bloquea al superar la cuota y separa las claves', async () => {
    const limiter = new MemoryRateLimiter(QUOTA);
    expect((await limiter.limit('ip:1')).allowed).toBe(true);
    expect((await limiter.limit('ip:1')).allowed).toBe(true);

    const blocked = await limiter.limit('ip:1');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect((await limiter.limit('ip:2')).allowed).toBe(true);
  });

  it('DurableObjectRateLimiter consulta el contador de la clave con su cuota', async () => {
    const consume = vi.fn().mockResolvedValue({ allowed: false, retryAfterSeconds: 9 });
    const getByName = vi.fn().mockReturnValue({ consume });

    const result = await new DurableObjectRateLimiter({ getByName }, QUOTA).limit('ip:1');

    expect(getByName).toHaveBeenCalledWith('ip:1');
    expect(consume).toHaveBeenCalledWith(QUOTA);
    expect(result).toEqual({ allowed: false, retryAfterSeconds: 9 });
  });

  it('DurableObjectRateLimiter rechaza la petición si el contador falla', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const consume = vi.fn().mockRejectedValue(new Error('sin conexión'));
    const limiter = new DurableObjectRateLimiter({ getByName: () => ({ consume }) }, QUOTA);

    expect((await limiter.limit('ip:1')).allowed).toBe(false);
  });

  it('fuera de Cloudflare reutiliza el mismo limitador en memoria por nombre', () => {
    expect(resolveRateLimiter('prueba', QUOTA)).toBe(resolveRateLimiter('prueba', QUOTA));
  });
});
