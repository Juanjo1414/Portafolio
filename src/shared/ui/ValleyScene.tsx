/**
 * Fondo «Valle nocturno»: el Valle de Aburrá con las luces de Medellín.
 *
 * Lo usan el escritorio, el móvil, el arranque y la pantalla de bloqueo. De noche
 * se encienden las luces; en el tema claro los mismos tokens pintan el valle de día.
 * Es un SVG estático: no consume procesador salvo por el titileo, que es CSS.
 */

import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { cityLights, RIDGES, ridgePath, SCENE_HEIGHT, SCENE_WIDTH } from './valley-geometry';

const LIGHTS_PER_RIDGE = [130, 220, 170];

const LAYERS = RIDGES.map((ridge, index) => ({
  path: ridgePath(ridge),
  lights: cityLights(ridge, LIGHTS_PER_RIDGE[index] ?? 0),
}));

/** Propiedades de `ValleyScene`. */
export interface ValleySceneProps {
  /** Hace titilar algunas luces. Se desactiva al reducir el movimiento. */
  animated?: boolean;
}

/**
 * Pinta el cielo, las tres cordilleras y las luces ocupando todo su contenedor.
 *
 * @param props  Si las luces deben titilar.
 * @returns Capa decorativa oculta para lectores de pantalla.
 */
export function ValleyScene({ animated = false }: ValleySceneProps): ReactNode {
  return (
    <div
      aria-hidden="true"
      data-testid="valley-scene"
      className="valley-sky pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        className="h-full w-full"
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        preserveAspectRatio="xMidYMax slice"
      >
        {LAYERS.map((layer, index) => (
          <g key={layer.path}>
            <path d={layer.path} fill={`var(--ridge-${index + 1})`} />
            {layer.lights.map((light, lightIndex) => (
              <circle
                key={lightIndex}
                cx={light.x}
                cy={light.y}
                r={light.radius}
                fill="var(--city-light)"
                className={cn(animated && light.twinkles && 'valley-twinkle')}
                style={
                  light.twinkles ? { animationDelay: `${(lightIndex % 9) * 0.7}s` } : undefined
                }
              />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
