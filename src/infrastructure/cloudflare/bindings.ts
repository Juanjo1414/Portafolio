/**
 * Acceso a los recursos que Cloudflare conecta al Worker (*bindings*).
 */

import { getCloudflareContext } from '@opennextjs/cloudflare';

/**
 * Busca un binding declarado en `wrangler.jsonc`.
 *
 * @typeParam T  Tipo del binding.
 * @param name  Nombre del binding (ej. `AI`).
 * @returns El binding, o `undefined` fuera de Cloudflare (desarrollo, pruebas y `next start`).
 */
export function getCloudflareBinding<T>(name: string): T | undefined {
  try {
    const env = getCloudflareContext().env as unknown as Record<string, unknown>;
    return env[name] as T | undefined;
  } catch {
    // Fuera de Cloudflare el contexto no existe y la función lanza un error esperado.
    return undefined;
  }
}
