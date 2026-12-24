'use client';

/**
 * El Valle de Aburrá, el lugar donde ocurre todo JuanjoOS.
 *
 * Lo usan el escritorio, el móvil, el arranque y la pantalla de bloqueo. Pinta el
 * cielo según la hora real de Medellín, las montañas con sus barrios, el centro
 * con el Coltejer, el metrocable y el metro. Detrás de las montañas puede asomar
 * un texto gigante: el nombre en el escritorio o la hora en la pantalla de bloqueo.
 *
 * Cada plano es un SVG aparte para que el navegador los mueva por separado sin
 * volver a dibujarlos.
 */

import { type ReactNode, useRef } from 'react';
import { cn } from '@/shared/lib/cn';
import { CitySkyline } from './CitySkyline';
import { Metrocable } from './Metrocable';
import { useMedellinMoment } from './useMedellinMoment';
import { useParallax } from './useParallax';
import {
  cityLights,
  type LightGroup,
  RIDGES,
  ridgePath,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  starsPath,
} from './valley-geometry';

const [FAR_RIDGE, MIDDLE_RIDGE, NEAR_RIDGE] = RIDGES.map((ridge, index) => ({
  path: ridgePath(ridge),
  warm: cityLights(ridge, [210, 420, 260][index] ?? 0),
  white: cityLights(ridge, [40, 110, 70][index] ?? 0, 77),
}));
const STARS = starsPath(150);

/** Propiedades de `ValleyScene`. */
export interface ValleySceneProps {
  /** Activa el metrocable, el metro, el titileo y la profundidad con el ratón. */
  animated?: boolean;
  /** Texto gigante que asoma detrás de las montañas. Es decorativo. */
  headline?: string;
  /** Tamaño del texto: `clock` para textos muy cortos, como la hora. */
  headlineSize?: 'name' | 'clock';
  /** Enciende la ciudad por barrios, del centro hacia afuera, al aparecer. */
  powerOn?: boolean;
}

/** Plano de la escena; `depth` indica cuánto se mueve con el ratón. */
function Layer({ depth, children }: { depth: number; children: ReactNode }): ReactNode {
  return (
    <svg
      className="valley-layer"
      style={{ '--depth': depth } as React.CSSProperties}
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}

/** Luces de una ladera: cálidas de las casas y blancas de las avenidas. */
function Lights({ warm, white }: { warm: LightGroup[]; white: LightGroup[] }): ReactNode {
  return (
    <>
      {warm.map(({ path, ring }) => (
        <path
          key={`warm-${ring}`}
          d={path}
          className="valley-lights"
          data-ring={ring}
          stroke="var(--city-light)"
          strokeWidth="2.3"
        />
      ))}
      {white.map(({ path, ring }) => (
        <path
          key={`white-${ring}`}
          d={path}
          className="valley-lights valley-twinkle"
          data-ring={ring}
          stroke="var(--city-light-bright)"
          strokeWidth="3"
        />
      ))}
    </>
  );
}

/**
 * Pinta la escena completa ocupando todo su contenedor.
 *
 * @param props  Movimiento, texto de fondo y encendido inicial.
 * @returns Capa decorativa oculta para lectores de pantalla.
 */
export function ValleyScene({
  animated = false,
  headline,
  headlineSize = 'name',
  powerOn = false,
}: ValleySceneProps): ReactNode {
  const sceneRef = useRef<HTMLDivElement>(null);
  const moment = useMedellinMoment();
  useParallax(sceneRef, animated);

  return (
    <div
      ref={sceneRef}
      aria-hidden="true"
      data-testid="valley-scene"
      data-moment={moment}
      className={cn(
        'valley-sky pointer-events-none absolute inset-0 overflow-hidden',
        animated && 'valley-animated',
        powerOn && 'valley-power-on',
      )}
    >
      <Layer depth={3}>
        <path className="valley-stars" d={STARS} stroke="#ffffff" strokeWidth="1.8" />
        <circle className="valley-orb" cx="1190" cy="150" r="34" fill="var(--sky-orb)" />
      </Layer>

      {headline && (
        <Layer depth={7}>
          <defs>
            <linearGradient id="valley-headline-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.1" stopColor="var(--headline-top)" />
              <stop offset="1" stopColor="var(--headline-bottom)" />
            </linearGradient>
          </defs>
          <text
            className={cn('valley-headline', headlineSize === 'clock' && 'valley-headline-clock')}
            x={SCENE_WIDTH / 2}
            y="506"
            textAnchor="middle"
            fill="url(#valley-headline-fill)"
          >
            {headline}
          </text>
        </Layer>
      )}

      {FAR_RIDGE && (
        <Layer depth={11}>
          <path d={FAR_RIDGE.path} fill="var(--ridge-1)" />
          <Lights {...FAR_RIDGE} />
        </Layer>
      )}

      {MIDDLE_RIDGE && (
        <Layer depth={17}>
          <defs>
            <radialGradient id="valley-city-glow">
              <stop offset="0" stopColor="var(--city-glow)" />
              <stop offset="1" stopColor="var(--city-glow)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={MIDDLE_RIDGE.path} fill="var(--ridge-2)" />
          <Lights {...MIDDLE_RIDGE} />
          <Metrocable animated={animated} />
          <CitySkyline />
        </Layer>
      )}

      {NEAR_RIDGE && (
        <Layer depth={26}>
          <path d={NEAR_RIDGE.path} fill="var(--ridge-3)" />
          <path className="valley-metro" d={NEAR_RIDGE.path} pathLength="1000" />
          <Lights {...NEAR_RIDGE} />
        </Layer>
      )}
    </div>
  );
}
