/**
 * Utilidades de formateo de fechas mensuales (`AAAA-MM`) basadas en `Intl.DateTimeFormat`.
 *
 * Convierte fechas almacenadas en `content/*.json` (como `"2025-03"`) en rangos
 * legibles según el idioma activo (por ejemplo, `"mar 2025 – Actualidad"`),
 * evitando dependencias externas como Moment o date-fns.
 */

import type { Locale } from '@/core/content/types';

/**
 * Formatea una fecha `AAAA-MM` en mes abreviado y año localizado.
 *
 * @param yearMonth  Cadena en formato `AAAA-MM`.
 * @param locale     Idioma de salida (`es` o `en`).
 * @returns Fecha legible o la cadena original si no cumple el patrón esperado.
 */
export function formatYearMonth(yearMonth: string, locale: Locale = 'es'): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(yearMonth);
  if (!match) {
    return yearMonth;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  // Usamos UTC al día 15 para evitar desplazamientos de mes por zona horaria.
  const date = new Date(Date.UTC(year, month - 1, 15));
  const intlLocale = locale === 'en' ? 'en-US' : 'es-CO';

  const monthName = new Intl.DateTimeFormat(intlLocale, { month: 'short', timeZone: 'UTC' })
    .format(date)
    .replace('.', '');
  return `${monthName} ${year}`;
}

/**
 * Formatea un rango de fechas `startDate` – `endDate` (o "Actualidad" si está en curso).
 *
 * @param startDate  Fecha de inicio (`AAAA-MM`).
 * @param endDate    Fecha de fin opcional (`AAAA-MM`).
 * @param locale     Idioma de salida (`es` o `en`).
 * @returns Cadena del rango lista para mostrar en el CV o proyectos.
 */
export function formatDateRange(
  startDate: string,
  endDate?: string,
  locale: Locale = 'es',
): string {
  const start = formatYearMonth(startDate, locale);
  if (!endDate) {
    const ongoingLabel = locale === 'en' ? 'Present' : 'Actualidad';
    return `${start} – ${ongoingLabel}`;
  }
  const end = formatYearMonth(endDate, locale);
  return start === end ? start : `${start} – ${end}`;
}
