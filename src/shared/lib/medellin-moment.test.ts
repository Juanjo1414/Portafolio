/**
 * Pruebas del momento del día en Medellín (UTC−5 todo el año).
 */

import { describe, expect, it } from 'vitest';
import { getMedellinMoment } from './medellin-moment';

describe('getMedellinMoment', () => {
  it.each([
    ['2026-03-01T11:00:00Z', 'dawn'],
    ['2026-03-01T17:00:00Z', 'day'],
    ['2026-03-01T23:15:00Z', 'dusk'],
    ['2026-03-02T03:00:00Z', 'night'],
  ])('a las %s es %s en la ciudad', (iso, moment) => {
    expect(getMedellinMoment(new Date(iso))).toBe(moment);
  });
});
