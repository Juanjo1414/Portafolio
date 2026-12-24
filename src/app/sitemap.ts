/**
 * Generador de `sitemap.xml` para indexación en buscadores.
 */

import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/config/site';

/**
 * Declara las rutas públicas indexables de JuanjoOS (`/` y `/cv`).
 *
 * @returns Entradas de sitemap compatibles con Next.js App Router.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, '');
  const now = new Date();

  return [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${baseUrl}/cv`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];
}
