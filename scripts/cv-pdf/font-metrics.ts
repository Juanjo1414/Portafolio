/**
 * Medidas de la familia Times, la letra del PDF de la hoja de vida.
 *
 * Todo lector de PDF incluye esta letra, así que no hace falta incrustarla. A
 * cambio hay que conocer el ancho de cada carácter para partir renglones,
 * centrar y alinear a la derecha. Lo usa `pdf-writer.ts`.
 */

/** Variantes de letra disponibles en el documento. */
export type FontStyle = 'regular' | 'bold' | 'italic';

/** Anchos de los caracteres 32 a 126 del código ASCII, en milésimas del tamaño de letra. */
const ASCII_WIDTHS: Record<FontStyle, readonly number[]> = {
  regular: [
    250, 333, 408, 500, 500, 833, 778, 180, 333, 333, 500, 564, 250, 333, 250, 278, 500, 500, 500,
    500, 500, 500, 500, 500, 500, 500, 278, 278, 564, 564, 564, 444, 921, 722, 667, 667, 722, 611,
    556, 722, 722, 333, 389, 722, 611, 889, 722, 722, 556, 722, 667, 556, 611, 722, 722, 944, 722,
    722, 611, 333, 278, 333, 469, 500, 333, 444, 500, 444, 500, 444, 333, 500, 500, 278, 278, 500,
    278, 778, 500, 500, 500, 500, 333, 389, 278, 500, 500, 722, 500, 500, 444, 480, 200, 480, 541,
  ],
  bold: [
    250, 333, 555, 500, 500, 1000, 833, 278, 333, 333, 500, 570, 250, 333, 250, 278, 500, 500, 500,
    500, 500, 500, 500, 500, 500, 500, 333, 333, 570, 570, 570, 500, 930, 722, 667, 722, 722, 667,
    611, 778, 778, 389, 500, 778, 667, 944, 722, 778, 611, 778, 722, 556, 667, 722, 722, 1000, 722,
    722, 667, 333, 278, 333, 581, 500, 333, 500, 556, 444, 556, 444, 333, 500, 556, 278, 333, 556,
    278, 833, 556, 500, 556, 556, 444, 389, 333, 556, 500, 722, 500, 500, 444, 394, 220, 394, 520,
  ],
  italic: [
    250, 333, 420, 500, 500, 833, 778, 214, 333, 333, 500, 675, 250, 333, 250, 278, 500, 500, 500,
    500, 500, 500, 500, 500, 500, 500, 333, 333, 675, 675, 675, 500, 920, 611, 611, 667, 722, 611,
    611, 722, 722, 333, 444, 667, 556, 833, 667, 722, 611, 722, 611, 500, 556, 722, 611, 833, 611,
    556, 556, 389, 278, 389, 422, 500, 333, 500, 500, 444, 500, 444, 278, 500, 500, 278, 278, 444,
    278, 722, 500, 500, 500, 500, 389, 389, 278, 500, 444, 667, 444, 444, 389, 400, 275, 400, 541,
  ],
};

/** Ancho de los signos que no son ASCII ni letras con tilde; es igual en las tres variantes. */
const SYMBOL_WIDTHS: Readonly<Record<string, number>> = { '–': 500, '•': 350, '·': 250 };

/** Ancho que se asume para un carácter desconocido. */
const FALLBACK_WIDTH = 500;

/**
 * Calcula cuánto ocupa un texto en una línea.
 *
 * @param text   Texto a medir.
 * @param style  Variante de letra.
 * @param size   Tamaño de letra en puntos.
 * @returns Ancho en puntos.
 */
export function measureText(text: string, style: FontStyle, size: number): number {
  const units = Array.from(text).reduce((total, char) => {
    // En Times una letra con tilde mide lo mismo que la letra sola.
    const base = char.normalize('NFD').charCodeAt(0);
    return total + (SYMBOL_WIDTHS[char] ?? ASCII_WIDTHS[style][base - 32] ?? FALLBACK_WIDTH);
  }, 0);
  return (units * size) / 1000;
}
