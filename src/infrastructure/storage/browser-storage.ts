/**
 * Implementación de `KeyValueStorage` respaldada por `window.localStorage`.
 *
 * Protege todas las operaciones contra entornos SSR (`window === undefined`) y
 * contra errores del navegador (cuota llena o modo privado restrictivo), para
 * que una limitación de almacenamiento nunca rompa la aplicación.
 */

import type { KeyValueStorage } from '@/core/storage/key-value-storage';

/**
 * Adaptador seguro sobre `window.localStorage` con degradación elegante.
 */
export class BrowserStorage implements KeyValueStorage {
  private readonly prefix: string;

  /**
   * Crea un adaptador que prefija las claves para aislar datos de JuanjoOS.
   *
   * @param prefix  Prefijo aplicado a cada clave (por defecto `"juanjo-os:"`).
   */
  constructor(prefix = 'juanjo-os:') {
    this.prefix = prefix;
  }

  private resolveKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  /** Lee la clave desde `localStorage` o devuelve `null` si no está disponible. */
  public getItem(key: string): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      return window.localStorage.getItem(this.resolveKey(key));
    } catch {
      return null;
    }
  }

  /** Escribe en `localStorage` ignorando fallos de cuota o restricciones de privacidad. */
  public setItem(key: string, value: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(this.resolveKey(key), value);
    } catch {
      // Si el navegador bloquea la escritura (ej. modo incógnito estricto), seguimos sin romper la UI.
    }
  }

  /** Elimina la clave de `localStorage` de forma segura. */
  public removeItem(key: string): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.removeItem(this.resolveKey(key));
    } catch {
      // Degradación silenciosa segura cuando el almacenamiento no está disponible.
    }
  }
}
