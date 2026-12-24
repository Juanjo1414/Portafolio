/**
 * Escritor mínimo de PDF para la hoja de vida.
 *
 * Convierte una lista de líneas en un archivo PDF 1.4 con Helvetica, que todo
 * lector incluye, así que no hace falta instalar nada. El texto queda real y
 * seleccionable, como lo piden los sistemas que leen hojas de vida.
 */

/** Línea de texto con su estilo. */
export interface PdfLine {
  /** Texto a escribir. */
  text: string;
  /** Indica si va en negrita. */
  bold?: boolean;
  /** Tamaño de letra en puntos. */
  size: number;
  /** Espacio antes de la línea, en puntos. */
  spaceBefore: number;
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
  /** Idioma en formato BCP 47 (`es` o `en`). */
  language: string;
}

const PAGE = { width: 612, height: 792, marginX: 48, marginY: 48 };

/**
 * Codifica texto en la sintaxis de cadenas de PDF (`WinAnsiEncoding`).
 *
 * @param input  Texto original.
 * @returns Texto escapado; lo que no existe en Latin-1 se cambia por un equivalente.
 */
function encodeText(input: string): string {
  const normalized = input
    .replace(/[–—]/g, '-')
    .replace(/[«»“”]/g, '"')
    .replace(/[‘’]/g, "'");

  return Array.from(normalized, (char) => {
    const code = char.charCodeAt(0);
    if (char === '•') return '\\225';
    if ('\\()'.includes(char)) return `\\${char}`;
    if (code >= 32 && code <= 126) return char;
    if (code >= 160 && code <= 255) return `\\${code.toString(8).padStart(3, '0')}`;
    return ' ';
  }).join('');
}

/** Altura que ocupa una línea, incluido el espacio anterior. */
function lineHeight(line: PdfLine): number {
  return line.spaceBefore + line.size + 2;
}

/** Reparte las líneas en páginas y devuelve las instrucciones de dibujo de cada una. */
function layoutPages(lines: PdfLine[]): string[] {
  const top = PAGE.height - PAGE.marginY;
  const pages: string[][] = [[]];
  let y = top;

  lines.forEach((line, index) => {
    const next = lines[index + 1];
    const needed = lineHeight(line) + (line.keepWithNext && next ? lineHeight(next) * 2 : 0);
    if (y - needed < PAGE.marginY) {
      pages.push([]);
      y = top;
    }

    y -= line.spaceBefore + line.size;
    const commands = pages[pages.length - 1];
    commands?.push(
      `BT /${line.bold ? 'F2' : 'F1'} ${line.size} Tf 1 0 0 1 ${PAGE.marginX} ${y.toFixed(1)} Tm (${encodeText(line.text)}) Tj ET`,
    );
    if (line.underline) {
      const ruleY = (y - 4).toFixed(1);
      commands?.push(
        `0.6 w 0.7 G ${PAGE.marginX} ${ruleY} m ${PAGE.width - PAGE.marginX} ${ruleY} l S`,
      );
      y -= 4;
    }
    y -= 2;
  });

  return pages.map((commands) => commands.join('\n'));
}

/**
 * Construye el archivo PDF completo.
 *
 * @param lines     Líneas en orden de lectura.
 * @param metadata  Título, autor e idioma del documento.
 * @returns Contenido binario listo para guardar.
 */
export function buildPdf(lines: PdfLine[], metadata: PdfMetadata): Buffer {
  const pages = layoutPages(lines);
  // Los objetos 1 a 5 son fijos; cada página usa después dos: ella misma y su contenido.
  const pageId = (index: number): number => 6 + index * 2;
  const font = (name: string): string =>
    `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;

  const objects = [
    `<< /Type /Catalog /Pages 2 0 R /Lang (${metadata.language}) >>`,
    `<< /Type /Pages /Kids [${pages.map((_, i) => `${pageId(i)} 0 R`).join(' ')}] /Count ${pages.length} >>`,
    font('Helvetica'),
    font('Helvetica-Bold'),
    `<< /Title (${encodeText(metadata.title)}) /Author (${encodeText(metadata.author)}) >>`,
    ...pages.flatMap((stream, i) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageId(i) + 1} 0 R >>`,
      `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
    ]),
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
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(body, 'latin1');
}
