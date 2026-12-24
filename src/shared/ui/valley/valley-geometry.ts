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

/** Grupo de luces que se dibuja con un solo trazo y se enciende al mismo tiempo. */
export interface LightGroup {
  /** Atributo `d` con un punto por luz. */
  path: string;
  /** Cercanía al centro de la ciudad: `0` es el centro y enciende primero. */
  ring: number;
}

/** Cantidad de anillos en que se reparte la ciudad para encenderse. */
export const LIGHT_RINGS = 6;

const CLUSTERS_PER_RIDGE = 26;
const CLUSTER_SPREAD = 58;

/**
 * Reparte las luces de los barrios sobre la ladera de una cordillera.
 *
 * Las luces se agrupan en barrios, más juntos hacia el fondo del valle. Cada
 * anillo es un solo trazo con cientos de puntos: así la página no carga cientos
 * de elementos.
 *
 * @param ridge  Cordillera sobre la que se encienden las luces.
 * @param count  Cantidad de luces.
 * @param seed   Semilla; cambiarla da otra distribución igual de estable.
 * @returns Un grupo por anillo, del centro hacia afuera.
 */
export function cityLights(ridge: RidgeShape, count: number, seed = LIGHT_SEED): LightGroup[] {
  const random = createRandom(seed + ridge.edgeY);
  const clusters = Array.from({ length: CLUSTERS_PER_RIDGE }, () => ({
    // Promediar dos valores concentra los barrios hacia el centro del valle.
    x: ((random() + random()) / 2) * SCENE_WIDTH,
    depth: random() ** 1.5 * 120,
  }));
  const rings = Array.from({ length: LIGHT_RINGS }, () => '');

  for (let i = 0; i < count; i++) {
    const cluster = clusters[i % CLUSTERS_PER_RIDGE] ?? { x: SCENE_WIDTH / 2, depth: 0 };
    const x = cluster.x + (random() + random() - 1) * CLUSTER_SPREAD * 2;
    const depth = Math.max(0, cluster.depth + (random() - 0.5) * 60);
    const y = ridgeHeight(ridge, x) + 8 + depth;
    const distance = Math.min(0.999, Math.abs(x / SCENE_WIDTH - 0.5) * 2);
    rings[Math.floor(distance * LIGHT_RINGS)] += `M${x.toFixed(0)} ${y.toFixed(0)}h0`;
  }

  return rings.map((path, ring) => ({ path, ring })).filter((group) => group.path !== '');
}

/**
 * Dibuja el cielo estrellado como un solo trazo de puntos.
 *
 * @param count  Cantidad de estrellas.
 * @returns Atributo `d` de SVG.
 */
export function starsPath(count: number): string {
  const random = createRandom(LIGHT_SEED);
  return Array.from({ length: count }, () => {
    const x = (random() * SCENE_WIDTH).toFixed(0);
    const y = (random() ** 1.4 * 380).toFixed(0);
    return `M${x} ${y}h0`;
  }).join('');
}

/** Edificio rectangular del centro de la ciudad. */
export interface Building {
  x: number;
  width: number;
  height: number;
  /** Ventanas encendidas, como un solo trazo. */
  windows: string;
}

/** Línea del suelo sobre la que se apoya el centro de la ciudad. */
export const SKYLINE_BASE_Y = 830;

/**
 * Genera los edificios del centro, más altos hacia la mitad.
 *
 * @returns Edificios de izquierda a derecha; dejan libre el lugar del Coltejer.
 */
export function skylineBuildings(): Building[] {
  const random = createRandom(LIGHT_SEED * 3);
  const buildings: Building[] = [];
  let x = 430;
  while (x < 1010) {
    const width = 16 + random() * 22;
    const closeness = 1 - Math.abs(x - 720) / 300;
    const height = 58 + closeness * 62 + random() * 48;
    let windows = '';
    for (let wy = SKYLINE_BASE_Y - height + 8; wy < SKYLINE_BASE_Y - 20; wy += 7) {
      for (let wx = x + 5; wx < x + width - 3; wx += 6) {
        if (random() > 0.5) windows += `M${wx.toFixed(1)} ${wy.toFixed(1)}h0`;
      }
    }
    buildings.push({ x, width, height, windows });
    x += width + 2 + random() * 9;
  }
  return buildings;
}
