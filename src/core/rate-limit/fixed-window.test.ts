/**
 * Pruebas de la cuota por ventana fija compartida por todos los limitadores.
 */

import { describe, expect, it } from 'vitest';
import { consumeFixedWindow } from './fixed-window';

const QUOTA = { maxRequests: 2, windowMs: 10_000 };

describe('consumeFixedWindow', () => {
  it('permite peticiones hasta llegar al máximo y luego indica cuánto esperar', () => {
    const first = consumeFixedWindow(undefined, QUOTA, 1_000);
    const second = consumeFixedWindow(first.state, QUOTA, 2_000);
    const third = consumeFixedWindow(second.state, QUOTA, 3_000);

    expect(first.result.allowed).toBe(true);
    expect(second.result.allowed).toBe(true);
    expect(third.result).toEqual({ allowed: false, retryAfterSeconds: 8 });
    expect(third.state).toEqual(second.state);
  });

  it('vuelve a empezar cuando termina la ventana', () => {
    const blocked = { count: 2, resetAt: 11_000 };
    const next = consumeFixedWindow(blocked, QUOTA, 11_000);

    expect(next.result.allowed).toBe(true);
    expect(next.state).toEqual({ count: 1, resetAt: 21_000 });
  });

  it('bloquea siempre cuando la cuota es cero', () => {
    expect(consumeFixedWindow(undefined, { ...QUOTA, maxRequests: 0 }, 0).result.allowed).toBe(
      false,
    );
  });
});
