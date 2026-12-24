/**
 * Escritor mínimo de PDF para la hoja de vida.
 *
 * Convierte una lista de líneas en un archivo PDF 1.4 con letra Times, que todo
 * lector incluye, así que no hace falta instalar nada. El texto queda real,
 * seleccionable y en orden de lectura, como lo piden los sistemas de selección
 * de personal (ATS): una columna, sin tablas, imágenes ni cuadros de texto.
 */

import { measureText, type FontStyle } from './font-metrics';

/** Tramo de texto con un mismo estilo. */
export interface PdfRun {
  /** Texto a escribir. */
  text: string;
  /** Variante de letra; normal si se omite. */
  style?: FontStyle;
  /** Dirección que se abre al pulsar el tramo. */
  link?: string;
}

/** Línea de texto con su estilo. */
export interface PdfLine {
  /** Tramos de la línea, en orden de lectura. */
  runs: PdfRun[];
  /** Tamaño de letra en puntos. */
  size: number;
  /** Espacio antes de la línea, en puntos. */
  spaceBefore: number;
  /** Centra la línea en la página. */
  centered?: boolean;
  /** Texto alineado al margen derecho, por ejemplo una fecha. */
  right?: PdfRun;
  /** Sangría izquierda en puntos. */
  indent?: number;
  /** Dibuja una línea fina debajo (títulos de sección). */
  underline?: boolean;
  /** Evita que quede sola al final de una página, separada de lo que sigue. */
  keepWithNext?: boolean;
}

/** Datos del documento que muestran los lectores de PDF. */
export interface PdfMetadata {
  /** Título del documento. */
  title: string;
  /** Autor del documento. */
  author: string;
  /** Tema y palabras clave del documento. */
  keywords: string;
  /** Idioma en formato BCP 47 (`es` o `en`). */
  language: string;
}

/** Hoja A4, en puntos. */
const PAGE = { width: 595, height: 842, marginX: 54, marginY: 42 };

/** Ancho útil de la página, en puntos. */
export const CONTENT_WIDTH = PAGE.width - PAGE.marginX * 2;

/** Nombre de cada letra dentro del archivo. */
const FONT_NAMES: Record<FontStyle, string> = { regular: 'F1', bold: 'F2', italic: 'F3' };

/** Contenido de una página: instrucciones de dibujo y zonas con enlace. */
interface PageContent {
  commands: string[];
  links: string[];
}

/**
 * Codifica texto en la sintaxis de cadenas de PDF (`WinAnsiEncoding`).
 *
 * @param input  Texto original.
 * @returns Texto escapado; lo que no existe en esa tabla se cambia por un equivalente.
 */
function encodeText(input: string): string {
  const normalized = input
    .replace(/—/g, '–')
    .replace(/[«»“”]/g, '"')
    .replace(/[‘’]/g, "'");

  return Array.from(normalized, (char) => {
    const code = char.charCodeAt(0);
    if (char === '•') return '\\225';
    if (char === '–') return '\\226';
    if ('\\()'.includes(char)) return `\\${char}`;
    if (code >= 32 && code <= 126) return char;
    if (code >= 160 && code <= 255) return `\\${code.toString(8).padStart(3, '0')}`;
    return ' ';
  }).join('');
}

/** Ancho total de varios tramos seguidos. */
function runsWidth(runs: readonly PdfRun[], size: number): number {
  return runs.reduce((sum, run) => sum + measureText(run.text, run.style ?? 'regular', size), 0);
}

/** Escribe tramos seguidos a partir de un punto y registra sus enlaces. */
function drawRuns(
  page: PageContent,
  runs: readonly PdfRun[],
  size: number,
  startX: number,
  y: number,
): void {
  const texts = runs.map(
    (run) => `/${FONT_NAMES[run.style ?? 'regular']} ${size} Tf (${encodeText(run.text)}) Tj`,
  );
  page.commands.push(`BT 1 0 0 1 ${startX.toFixed(1)} ${y.toFixed(1)} Tm ${texts.join(' ')} ET`);

  let x = startX;
  for (const run of runs) {
    const end = x + runsWidth([run], size);
    if (run.link) {
      const area = [x, y - 2, end, y + size].map((value) => value.toFixed(1)).join(' ');
      page.links.push(
        `<< /Type /Annot /Subtype /Link /Rect [${area}] /Border [0 0 0] /A << /S /URI /URI (${encodeText(run.link)}) >> >>`,
      );
    }
    x = end;
  }
}

/** Altura que ocupa una línea, incluido el espacio anterior. */
function lineHeight(line: PdfLine): number {
  return line.spaceBefore + line.size + 2;
}

/** Reparte las líneas en páginas y devuelve el contenido de cada una. */
function layoutPages(lines: readonly PdfLine[]): PageContent[] {
  const top = PAGE.height - PAGE.marginY;
  let page: PageContent = { commands: [], links: [] };
  const pages = [page];
  let y = top;

  lines.forEach((line, index) => {
    const next = lines[index + 1];
    const needed = lineHeight(line) + (line.keepWithNext && next ? lineHeight(next) * 2 : 0);
    if (y - needed < PAGE.marginY) {
      page = { commands: [], links: [] };
      pages.push(page);
      y = top;
    }

    y -= line.spaceBefore + line.size;
    const offset = line.centered
      ? (CONTENT_WIDTH - runsWidth(line.runs, line.size)) / 2
      : (line.indent ?? 0);
    drawRuns(page, line.runs, line.size, PAGE.marginX + offset, y);
    if (line.right) {
      const x = PAGE.width - PAGE.marginX - runsWidth([line.right], line.size);
      drawRuns(page, [line.right], line.size, x, y);
    }
    if (line.underline) {
      const ruleY = (y - 4).toFixed(1);
      page.commands.push(
        `0.6 w 0.3 G ${PAGE.marginX} ${ruleY} m ${PAGE.width - PAGE.marginX} ${ruleY} l S`,
      );
      y -= 4;
    }
    y -= 2;
  });

  return pages;
}

/**
 * Construye el archivo PDF completo.
 *
 * @param lines     Líneas en orden de lectura.
 * @param metadata  Título, autor, palabras clave e idioma del documento.
 * @returns Contenido binario listo para guardar.
 */
export function buildPdf(lines: readonly PdfLine[], metadata: PdfMetadata): Buffer {
  const pages = layoutPages(lines);
  // Los objetos 1 a 6 son fijos; cada página usa después dos: ella misma y su contenido.
  const pageId = (index: number): number => 7 + index * 2;
  const font = (name: string): string =>
    `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;

  const objects = [
    `<< /Type /Catalog /Pages 2 0 R /Lang (${metadata.language}) /ViewerPreferences << /DisplayDocTitle true >> >>`,
    `<< /Type /Pages /Kids [${pages.map((_, i) => `${pageId(i)} 0 R`).join(' ')}] /Count ${pages.length} >>`,
    font('Times-Roman'),
    font('Times-Bold'),
    font('Times-Italic'),
    `<< /Title (${encodeText(metadata.title)}) /Author (${encodeText(metadata.author)}) /Keywords (${encodeText(metadata.keywords)}) >>`,
    ...pages.flatMap(({ commands, links }, i) => {
      const stream = commands.join('\n');
      return [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Annots [${links.join(' ')}] /Contents ${pageId(i) + 1} 0 R >>`,
        `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
      ];
    }),
  ];

  let body = '%PDF-1.4\n';
  const offsets = objects.map((object, i) => {
    const offset = Buffer.byteLength(body, 'latin1');
    body += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });

  const xrefOffset = Buffer.byteLength(body, 'latin1');
  const xref = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xref}`;
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(body, 'latin1');
}
