/**
 * Implementación en memoria de `KeyValueStorage`.
 *
 * Se utiliza en pruebas unitarias, renderizado en el servidor (SSR) y como
 * respaldo seguro cuando el navegador bloquea `localStorage` (por ejemplo, en
 * modos de privacidad estrictos).
 */

import type { KeyValueStorage } from '@/core/storage/key-value-storage';

/**
 * Almacén clave-valor efímero respaldado por un `Map` en memoria.
 */
export class MemoryStorage implements KeyValueStorage {
  private readonly store = new Map<string, string>();

  /**
   * Crea un almacén opcionalmente precargado con pares clave-valor iniciales.
   *
   * @param initial  Valores iniciales opcionales para escenarios de prueba.
   */
  constructor(initial?: Record<string, string>) {
    if (initial) {
      for (const [key, value] of Object.entries(initial)) {
        this.store.set(key, value);
      }
    }
  }

  /** Recupera el valor de la clave o `null` si no existe. */
  public getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  /** Almacena un valor asociado a la clave. */
  public setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  /** Borra la clave si existía. */
  public removeItem(key: string): void {
    this.store.delete(key);
  }
}
