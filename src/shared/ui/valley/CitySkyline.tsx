/**
 * Centro de Medellín: edificios y, en la mitad, el Coltejer con su punta de aguja.
 */

import type { ReactNode } from 'react';
import { SKYLINE_BASE_Y, skylineBuildings } from './valley-geometry';

const BUILDINGS = skylineBuildings();

/** Silueta del edificio Coltejer: un bloque que termina en aguja, con su ojo. */
const COLTEJER_PATH = `M694 ${SKYLINE_BASE_Y}V664L712 604Q716 592 720 604L738 664V${SKYLINE_BASE_Y}ZM713 646a3 9 0 0 0 6 0a3 9 0 0 0 -6 0Z`;

const COLTEJER_WINDOWS = Array.from({ length: 20 }, (_, floor) => {
  const y = 680 + floor * 7;
  return [700, 706, 712, 720, 726, 732]
    .filter((_x, column) => (floor * 5 + column * 3) % 7 !== 0)
    .map((x) => `M${x} ${y}h0`)
    .join('');
}).join('');

/**
 * Dibuja el centro de la ciudad dentro de la escena del valle.
 *
 * @returns Grupo SVG con edificios y ventanas encendidas.
 */
export function CitySkyline(): ReactNode {
  return (
    <g>
      <ellipse cx="720" cy="800" rx="520" ry="190" fill="url(#valley-city-glow)" />
      <g fill="var(--skyline)">
        {BUILDINGS.map(({ x, width, height }) => (
          <rect key={x} x={x} y={SKYLINE_BASE_Y - height} width={width} height={height} />
        ))}
        <path d={COLTEJER_PATH} fillRule="evenodd" />
      </g>
      <g className="valley-lights" data-ring="0" stroke="var(--city-light)" strokeWidth="2">
        {BUILDINGS.map(({ x, windows }) => (
          <path key={x} d={windows} opacity="0.75" />
        ))}
        <path d={COLTEJER_WINDOWS} />
      </g>
    </g>
  );
}
