/**
 * Metrocable: la línea que sube desde el valle hasta la ladera oriental.
 */

import type { ReactNode } from 'react';

/** Recorrido del cable, con la curva natural entre cada torre. */
const CABLE_PATH = 'M812 742Q880 712 944 652Q1010 608 1074 548Q1140 506 1204 446';

const PYLONS = [
  { x: 944, y: 652 },
  { x: 1074, y: 548 },
  { x: 1204, y: 446 },
];

const CABIN_COUNT = 6;
const TRIP_SECONDS = 48;

/** Propiedades de `Metrocable`. */
export interface MetrocableProps {
  /** Si es falso, las cabinas se dibujan quietas. */
  animated: boolean;
}

/**
 * Dibuja el cable, las torres y las cabinas.
 *
 * @param props  Si las cabinas deben moverse.
 * @returns Grupo SVG para la escena del valle.
 */
export function Metrocable({ animated }: MetrocableProps): ReactNode {
  return (
    <g>
      {PYLONS.map(({ x, y }) => (
        <path
          key={x}
          d={`M${x - 9} ${y}h18M${x} ${y}l-5 62M${x} ${y}l5 62`}
          stroke="var(--cable)"
          strokeWidth="2"
          fill="none"
        />
      ))}
      <path d={CABLE_PATH} stroke="var(--cable)" strokeWidth="1.4" fill="none" />

      {Array.from({ length: CABIN_COUNT }, (_, index) => {
        const progress = index / CABIN_COUNT;
        return (
          <g key={index}>
            <path d="M0 0v5" stroke="var(--cable)" strokeWidth="1.4" />
            <rect x="-6.5" y="5" width="13" height="10" rx="2.5" fill="var(--cabin)" />
            <path d="M-3.5 9h7" stroke="var(--cabin-window)" strokeWidth="3" />
            {/* Sin movimiento la animación dura un instante y deja la cabina en su lugar. */}
            <animateMotion
              path={CABLE_PATH}
              dur={animated ? `${TRIP_SECONDS}s` : '1ms'}
              begin={animated ? `${-progress * TRIP_SECONDS}s` : '0s'}
              repeatCount={animated ? 'indefinite' : 1}
              fill="freeze"
              keyPoints={animated ? '0;1' : `${progress};${progress}`}
              keyTimes="0;1"
              calcMode="linear"
            />
          </g>
        );
      })}
    </g>
  );
}
