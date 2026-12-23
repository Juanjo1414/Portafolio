/**
 * Pruebas unitarias de `MemoryStorage` y `BrowserStorage`.
 *
 * Comprueban lectura, escritura, borrado, aislamiento con prefijo y degradación
 * segura cuando `localStorage` lanza excepciones.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { BrowserStorage } from './browser-storage';
import { MemoryStorage } from './memory-storage';

describe('implementaciones de KeyValueStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('MemoryStorage guarda, lee y elimina valores en memoria', () => {
    const storage = new MemoryStorage({ inicial: 'ok' });

    expect(storage.getItem('inicial')).toBe('ok');
    expect(storage.getItem('faltante')).toBeNull();

    storage.setItem('tema', 'dark');
    expect(storage.getItem('tema')).toBe('dark');

    storage.removeItem('tema');
    expect(storage.getItem('tema')).toBeNull();
  });

  it('BrowserStorage guarda valores prefijados en localStorage y los elimina', () => {
    const storage = new BrowserStorage('test-os:');

    storage.setItem('accent', 'cyan');
    expect(window.localStorage.getItem('test-os:accent')).toBe('cyan');
    expect(storage.getItem('accent')).toBe('cyan');

    storage.removeItem('accent');
    expect(storage.getItem('accent')).toBeNull();
  });

  it('BrowserStorage degrada sin lanzar errores si localStorage falla', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const storage = new BrowserStorage();
    expect(storage.getItem('x')).toBeNull();
    expect(() => storage.setItem('x', '1')).not.toThrow();
    expect(() => storage.removeItem('x')).not.toThrow();
  });
});
