/**
 * Contrato mínimo de persistencia clave-valor (`KeyValueStorage`).
 *
 * Siguiendo los principios de segregación de interfaces (ISP) e inversión de
 * dependencias (DIP), los stores y servicios del dominio dependen de esta
 * abstracción en lugar de llamar a `window.localStorage` directamente.
 *
 * Sus implementaciones concretas viven en `src/infrastructure/storage/`.
 */

/**
 * Almacenamiento síncrono simple de pares clave-valor en texto plano.
 */
export interface KeyValueStorage {
  /** Obtiene el valor almacenado para la clave indicada, o `null` si no existe. */
  getItem(key: string): string | null;
  /** Guarda o actualiza el valor de una clave. */
  setItem(key: string, value: string): void;
  /** Elimina una clave almacenada si existe. */
  removeItem(key: string): void;
}
