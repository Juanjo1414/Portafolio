/**
 * Generador de `robots.txt` para controlar el rastreo de buscadores.
 */

import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/config/site';

/**
 * Permite indexar todo el sitio público y excluye los endpoints internos `/api/`.
 *
 * @returns Reglas de rastreo y enlace al sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.url.replace(/\/$/, '');

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
