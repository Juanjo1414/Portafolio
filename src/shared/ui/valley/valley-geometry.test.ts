/**
 * Pruebas de la geometría del fondo «Valle nocturno».
 */

import { describe, expect, it } from 'vitest';
import { cityLights, RIDGES, ridgeHeight, ridgePath, SCENE_WIDTH } from './valley-geometry';

describe('valley-geometry', () => {
  const ridge = RIDGES[1]!;

  it('forma un valle: el centro queda más abajo que los bordes', () => {
    expect(ridgeHeight(ridge, SCENE_WIDTH / 2)).toBeGreaterThan(ridgeHeight(ridge, 0));
  });

  it('dibuja un trazado cerrado', () => {
    expect(ridgePath(ridge)).toMatch(/^M0 900L.*Z$/);
  });

  it('enciende las mismas luces en cada carga y siempre bajo la cresta', () => {
    const lights = cityLights(ridge, 50);

    expect(cityLights(ridge, 50)).toEqual(lights);
    const points = lights.flatMap(({ path }) => [...path.matchAll(/M(-?\d+) (\d+)h0/g)]);
    expect(points).toHaveLength(50);
    for (const [, x, y] of points) {
      expect(Number(y)).toBeGreaterThanOrEqual(Math.floor(ridgeHeight(ridge, Number(x))));
    }
  });
});
