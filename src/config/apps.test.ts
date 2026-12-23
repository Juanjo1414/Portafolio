/**
 * Pruebas unitarias del registro de aplicaciones (`src/config/apps.ts`).
 *
 * Garantizan que cada app registrada tiene un ID único, tamaños mínimos coherentes
 * con su tamaño por defecto y una función `load` perezosa que resuelve un componente.
 */

import { describe, expect, it } from 'vitest';
import { APPS_REGISTRY, getAppById, getDesktopApps, getDockApps, toWindowAppSpec } from './apps';

describe('APPS_REGISTRY', () => {
  it('contiene identificadores únicos y tamaños mínimos menores o iguales al tamaño inicial', () => {
    const ids = new Set(APPS_REGISTRY.map((app) => app.id));
    expect(ids.size).toBe(APPS_REGISTRY.length);

    for (const app of APPS_REGISTRY) {
      expect(app.minSize.width).toBeLessThanOrEqual(app.defaultSize.width);
      expect(app.minSize.height).toBeLessThanOrEqual(app.defaultSize.height);
    }
  });

  it('permite consultar apps por ID, filtrar escritorio/dock y convertir a WindowAppSpec', () => {
    const about = getAppById('about');
    expect(about).toBeDefined();
    expect(getDesktopApps().length).toBeGreaterThanOrEqual(4);
    expect(getDockApps()).toHaveLength(4);

    const spec = toWindowAppSpec(about!, 'es');
    expect(spec.title).toBe('Sobre mí');
    expect(spec.singleton).toBe(true);
  });

  it('resuelve dinámicamente el componente por defecto de una app registrada', async () => {
    const about = getAppById('about')!;
    const mod = await about.load();
    expect(typeof mod.default).toBe('function');
  });
});
