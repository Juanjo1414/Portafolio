/**
 * Geometría del fondo «Valle nocturno»: las montañas y las luces de la ciudad.
 *
 * La usa `ValleyScene`. Todo se calcula con una semilla fija para que el dibujo
 * sea idéntico en el servidor y en el navegador y no cambie entre visitas.
 */

/** Ancho del lienzo lógico de la escena. */
export const SCENE_WIDTH = 1440;

/** Alto del lienzo lógico de la escena. */
export const SCENE_HEIGHT = 900;

/** Forma de una cordillera: altura base en los bordes y en el centro, y su relieve. */
export interface RidgeShape {
  /** Altura de la cresta en los extremos izquierdo y derecho. */
  edgeY: number;
  /** Altura de la cresta en el centro; mayor que `edgeY` para formar el valle. */
  centerY: number;
  /** Amplitud de las irregularidades de la cresta. */
  roughness: number;
}

/** Punto de luz de una casa o una calle. */
export interface CityLight {
  x: number;
  y: number;
  radius: number;
  /** Indica si esta luz titila. */
  twinkles: boolean;
}

/** Cordilleras de la más lejana a la más cercana. */
export const RIDGES: readonly RidgeShape[] = [
  { edgeY: 330, centerY: 510, roughness: 22 },
  { edgeY: 450, centerY: 640, roughness: 30 },
  { edgeY: 620, centerY: 790, roughness: 24 },
];

const RIDGE_STEPS = 72;
const LIGHT_SEED = 1414;

/** Generador pseudoaleatorio pequeño y determinista (mulberry32). */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Calcula la altura de la cresta de una cordillera en una posición horizontal.
 *
 * @param ridge  Forma de la cordillera.
 * @param x      Posición horizontal dentro del lienzo.
 * @returns Coordenada vertical de la cresta (crece hacia abajo).
 */
export function ridgeHeight(ridge: RidgeShape, x: number): number {
  const distanceToEdge = Math.abs(x / SCENE_WIDTH - 0.5) * 2;
  const base = ridge.centerY + (ridge.edgeY - ridge.centerY) * distanceToEdge ** 1.6;
  const relief = Math.sin(x / 97 + ridge.edgeY) * 0.7 + Math.sin(x / 41 + ridge.centerY) * 0.3;
  return base + relief * ridge.roughness;
}

/**
 * Construye el atributo `d` de SVG que rellena una cordillera hasta el borde inferior.
 *
 * @param ridge  Forma de la cordillera.
 * @returns Trazado cerrado.
 */
export function ridgePath(ridge: RidgeShape): string {
  const points = Array.from({ length: RIDGE_STEPS + 1 }, (_, step) => {
    const x = (step / RIDGE_STEPS) * SCENE_WIDTH;
    return `L${x.toFixed(0)} ${ridgeHeight(ridge, x).toFixed(1)}`;
  }).join('');
  return `M0 ${SCENE_HEIGHT}${points}L${SCENE_WIDTH} ${SCENE_HEIGHT}Z`;
}

/**
 * Reparte las luces sobre la ladera de una cordillera, más densas en el fondo del valle.
 *
 * @param ridge  Cordillera sobre la que se encienden las luces.
 * @param count  Cantidad de luces.
 * @returns Lista determinista de luces por debajo de la cresta.
 */
export function cityLights(ridge: RidgeShape, count: number): CityLight[] {
  const random = createRandom(LIGHT_SEED + ridge.edgeY);
  return Array.from({ length: count }, () => {
    // Promediar dos valores concentra las luces hacia el centro del valle.
    const x = ((random() + random()) / 2) * SCENE_WIDTH;
    const top = ridgeHeight(ridge, x) + 8;
    const depth = random() ** 1.8 * 110;
    return {
      x: Math.round(x),
      y: Math.round(top + depth),
      radius: random() > 0.92 ? 1.9 : 1.1,
      twinkles: random() > 0.93,
    };
  });
}
