/**
 * Configuración de OpenNext, que adapta el build de Next.js a Cloudflare Workers.
 *
 * Las páginas del portafolio se generan en el build y no cambian hasta el
 * siguiente despliegue, así que se sirven desde los archivos estáticos sin
 * necesitar una base de datos de caché.
 */

import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

const config = defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});

export default config;
