/**
 * Pruebas unitarias de la configuración global del sitio (`src/config/site.ts`).
 *
 * Verifica que el nombre del sistema operativo, la URL base y el idioma por
 * defecto estén correctamente definidos como fuente única de identidad.
 */

import { describe, expect, it } from 'vitest';
import { SITE_CONFIG } from './site';

describe('SITE_CONFIG', () => {
  it('define JuanjoOS como nombre del sistema operativo e idioma español por defecto', () => {
    expect(SITE_CONFIG.osName).toBe('JuanjoOS');
    expect(SITE_CONFIG.defaultLocale).toBe('es');
    expect(SITE_CONFIG.authorName.length).toBeGreaterThan(0);
  });

  it('expone una URL base válida para metadatos y SEO', () => {
    expect(() => new URL(SITE_CONFIG.url)).not.toThrow();
  });
});
