/**
 * Utilidad ligera para combinar clases CSS condicionales sin dependencias externas.
 *
 * Descarta valores falsy (`false`, `null`, `undefined`, `""`) y devuelve una
 * cadena limpia lista para el atributo `className`.
 */

/**
 * Une clases CSS válidas separadas por espacio.
 *
 * @param classes  Lista de clases o expresiones booleanas condicionales.
 * @returns Cadena final de clases CSS.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
