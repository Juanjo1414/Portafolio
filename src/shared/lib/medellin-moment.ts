/**
 * Momento del día en Medellín, sin importar desde dónde se visite el sitio.
 *
 * El fondo del escritorio lo usa para pintar el amanecer, el atardecer o la noche
 * de la ciudad. Medellín está cerca del ecuador: el sol sale y se oculta casi a
 * la misma hora todo el año, así que basta con franjas fijas.
 */

/** Momentos del día que cambian la luz del valle. */
export type DayMoment = 'dawn' | 'day' | 'dusk' | 'night';

/**
 * Calcula el momento del día en Medellín.
 *
 * @param date  Instante a evaluar.
 * @returns Franja correspondiente a la hora de Colombia.
 */
export function getMedellinMoment(date: Date): DayMoment {
  const [hour = 0, minute = 0] = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .format(date)
    .split(':')
    .map(Number);
  const time = hour + minute / 60;

  if (time >= 5.25 && time < 7.5) return 'dawn';
  if (time >= 7.5 && time < 17) return 'day';
  if (time >= 17 && time < 19) return 'dusk';
  return 'night';
}
