/**
 * Reparto de texto en renglones para el PDF de la hoja de vida.
 *
 * Mide cada palabra con la letra real, así los renglones llegan hasta el margen
 * aunque mezclen negrita y texto normal. Lo usa `resume-lines.ts`.
 */

import { measureText, type FontStyle } from './font-metrics';
import type { PdfRun } from './pdf-writer';

/** Une palabras seguidas con el mismo estilo en un solo tramo. */
function mergeWords(words: readonly { text: string; style: FontStyle }[]): PdfRun[] {
  const runs: { text: string; style: FontStyle }[] = [];
  words.forEach((word, index) => {
    const text = index === 0 ? word.text : ` ${word.text}`;
    const current = runs[runs.length - 1];
    if (current?.style === word.style) {
      current.text += text;
    } else {
      runs.push({ text, style: word.style });
    }
  });
  return runs;
}

/**
 * Parte un texto con estilos en renglones que caben en un ancho dado.
 *
 * @param runs   Tramos de texto en orden de lectura.
 * @param size   Tamaño de letra en puntos.
 * @param width  Ancho disponible en puntos.
 * @returns Un grupo de tramos por renglón.
 */
export function wrapRuns(runs: readonly PdfRun[], size: number, width: number): PdfRun[][] {
  const lines: { text: string; style: FontStyle }[][] = [];
  let used = 0;

  for (const { text, style = 'regular' } of runs) {
    for (const word of text.trim().split(/\s+/)) {
      const wordWidth = measureText(word, style, size);
      const spaceWidth = measureText(' ', style, size);
      const current = lines[lines.length - 1];
      if (current && used + spaceWidth + wordWidth <= width) {
        current.push({ text: word, style });
        used += spaceWidth + wordWidth;
      } else {
        lines.push([{ text: word, style }]);
        used = wordWidth;
      }
    }
  }
  return lines.map(mergeWords);
}
