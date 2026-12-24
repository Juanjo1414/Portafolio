/**
 * Generador portable del currículum en formato PDF (`pnpm cv:pdf`).
 *
 * Lee los datos validados desde `content/*.json` mediante `JsonContentRepository`
 * y genera archivos PDF 1.4 válidos y legibles en `public/cv/` (español e inglés)
 * sin dependencias nativas pesadas. Si `profile.json` define `"cvPdf": { "mode": "manual" }`,
 * respeta el archivo manual y omite la generación automática.
 *
 * En la Fase 7 (`F7-T3`) este generador se podrá enriquecer con diseño avanzado
 * usando `@react-pdf/renderer` conservando exactamente las mismas rutas de salida.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_CV_PDF_EN,
  DEFAULT_CV_PDF_ES,
  getFeaturedProjects,
  getSkillsByGroup,
  getSortedEducation,
  getSortedExperience,
  resolveLocalized,
} from '../src/core/content/selectors';
import type { Locale, PortfolioContent } from '../src/core/content/types';
import { JsonContentRepository } from '../src/infrastructure/content/json-content-repository';

interface PdfLine {
  text: string;
  font: 'F1' | 'F2';
  size: number;
  spaceBefore?: number;
}

/**
 * Codifica caracteres de texto en sintaxis literal PDF compatible con WinAnsiEncoding
 * (soporta tildes y ñ del español, reemplazando símbolos fuera de Latin-1 por ASCII seguro).
 *
 * @param input  Texto original en UTF-8.
 * @returns Cadena escapada para operadores `Tj` de PDF.
 */
function encodePdfText(input: string): string {
  const sanitized = input
    .replace(/·/g, '-')
    .replace(/–|—/g, '-')
    .replace(/[«»“”]/g, '"')
    .replace(/[‘’]/g, "'");

  let result = '';
  for (const char of sanitized) {
    const code = char.charCodeAt(0);
    if (char === '\\' || char === '(' || char === ')') {
      result += `\\${char}`;
    } else if (code >= 32 && code <= 126) {
      result += char;
    } else if (code >= 160 && code <= 255) {
      result += `\\${code.toString(8).padStart(3, '0')}`;
    } else {
      result += ' ';
    }
  }
  return result;
}

/**
 * Divide un párrafo largo en líneas cortas según un límite aproximado de caracteres.
 *
 * @param text      Texto a envolver.
 * @param maxChars  Máximo de caracteres por línea.
 * @returns Arreglo de líneas ajustadas.
 */
function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Construye las líneas estructuradas del CV para un idioma concreto.
 *
 * @param content  Contenido completo validado del portafolio.
 * @param locale   Idioma objetivo (`es` o `en`).
 * @returns Lista ordenada de líneas tipográficas.
 */
function buildResumeLines(content: PortfolioContent, locale: Locale): PdfLine[] {
  const { profile } = content;
  const isEn = locale === 'en';
  const lines: PdfLine[] = [];

  lines.push({ text: profile.fullName, font: 'F2', size: 18 });
  for (const l of wrapText(resolveLocalized(profile.headline, locale), 88)) {
    lines.push({ text: l, font: 'F1', size: 10, spaceBefore: 3 });
  }
  lines.push({
    text: `${profile.location}  |  ${profile.email}  |  ${profile.links.github}`,
    font: 'F1',
    size: 9,
    spaceBefore: 4,
  });

  // Resumen
  lines.push({
    text: isEn ? 'PROFESSIONAL SUMMARY' : 'PERFIL PROFESIONAL',
    font: 'F2',
    size: 11,
    spaceBefore: 14,
  });
  for (const l of wrapText(resolveLocalized(profile.summary, locale), 94)) {
    lines.push({ text: l, font: 'F1', size: 9.5, spaceBefore: 2 });
  }

  // Educación
  const education = getSortedEducation(content.education);
  if (education.length > 0) {
    lines.push({
      text: isEn ? 'EDUCATION' : 'FORMACION ACADEMICA',
      font: 'F2',
      size: 11,
      spaceBefore: 12,
    });
    for (const edu of education) {
      const range = `${edu.startDate} - ${edu.endDate ?? (isEn ? 'Present' : 'Actualidad')}`;
      lines.push({
        text: `${edu.institution} — ${resolveLocalized(edu.degree, locale)} (${range})`,
        font: 'F2',
        size: 9.5,
        spaceBefore: 5,
      });
      if (edu.status) {
        for (const l of wrapText(resolveLocalized(edu.status, locale), 92)) {
          lines.push({ text: l, font: 'F1', size: 9, spaceBefore: 2 });
        }
      }
    }
  }

  // Experiencia
  const experience = getSortedExperience(content.experience);
  if (experience.length > 0) {
    lines.push({
      text: isEn ? 'EXPERIENCE & PROGRAMS' : 'EXPERIENCIA Y PROGRAMAS',
      font: 'F2',
      size: 11,
      spaceBefore: 12,
    });
    for (const exp of experience) {
      const range = `${exp.startDate} - ${exp.endDate ?? (isEn ? 'Present' : 'Actualidad')}`;
      lines.push({
        text: `${resolveLocalized(exp.role, locale)} — ${exp.organization} (${range})`,
        font: 'F2',
        size: 9.5,
        spaceBefore: 5,
      });
      for (const l of wrapText(resolveLocalized(exp.summary, locale), 92)) {
        lines.push({ text: l, font: 'F1', size: 9, spaceBefore: 2 });
      }
    }
  }

  // Proyectos destacados
  const featuredProjects = getFeaturedProjects(content.projects, 3);
  if (featuredProjects.length > 0) {
    lines.push({
      text: isEn ? 'FEATURED PROJECTS' : 'PROYECTOS DESTACADOS',
      font: 'F2',
      size: 11,
      spaceBefore: 12,
    });
    for (const project of featuredProjects) {
      lines.push({
        text: `${project.title} [${project.stack.slice(0, 5).join(', ')}]`,
        font: 'F2',
        size: 9.5,
        spaceBefore: 5,
      });
      for (const l of wrapText(resolveLocalized(project.summary, locale), 92)) {
        lines.push({ text: l, font: 'F1', size: 9, spaceBefore: 2 });
      }
    }
  }

  // Habilidades
  const skills = getSkillsByGroup(content.skills);
  if (skills.length > 0) {
    lines.push({
      text: isEn ? 'TECHNICAL SKILLS' : 'HABILIDADES TECNICAS',
      font: 'F2',
      size: 11,
      spaceBefore: 12,
    });
    for (const group of skills) {
      const skillNames = group.items.map((item) => item.name).join(', ');
      const lineText = `${resolveLocalized(group.name, locale)}: ${skillNames}`;
      for (const l of wrapText(lineText, 94)) {
        lines.push({ text: l, font: 'F1', size: 9, spaceBefore: 2 });
      }
    }
  }

  // Certificaciones
  if (content.certifications.length > 0) {
    lines.push({
      text: isEn ? 'CERTIFICATIONS' : 'CERTIFICACIONES',
      font: 'F2',
      size: 11,
      spaceBefore: 12,
    });
    for (const cert of content.certifications) {
      lines.push({
        text: `- ${cert.title} (${cert.issuer})`,
        font: 'F1',
        size: 9,
        spaceBefore: 2,
      });
    }
  }

  return lines;
}

/**
 * Ensambla un buffer binario PDF 1.4 válido a partir de un conjunto de líneas tipográficas.
 *
 * @param lines  Líneas a renderizar en páginas A4 / Carta.
 * @returns Buffer binario listo para escribir a disco.
 */
function buildPdfBuffer(lines: PdfLine[]): Buffer {
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 48;
  const topY = pageHeight - 52;
  const minY = 52;

  const pageStreams: string[] = [];
  let commands: string[] = [];
  let cursorY = topY;

  for (const line of lines) {
    const step = line.size + (line.spaceBefore ?? 3) + 2;
    if (cursorY - step < minY) {
      pageStreams.push(commands.join('\n'));
      commands = [];
      cursorY = topY;
    }

    cursorY -= line.spaceBefore ?? 3;
    commands.push(
      `BT /${line.font} ${line.size} Tf 1 0 0 1 ${marginX} ${cursorY.toFixed(1)} Tm (${encodePdfText(line.text)}) Tj ET`,
    );
    cursorY -= line.size + 2;
  }

  if (commands.length > 0) {
    pageStreams.push(commands.join('\n'));
  }

  const objects: string[] = [];
  const addObject = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObject(
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  );
  const fontBoldId = addObject(
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  );

  const pageObjectIds: number[] = [];
  const pagesPlaceholderId = addObject('');

  for (const stream of pageStreams) {
    const streamBytes = Buffer.byteLength(stream, 'latin1');
    const contentId = addObject(`<< /Length ${streamBytes} >>\nstream\n${stream}\nendstream`);
    const pageId = addObject(
      `<< /Type /Page /Parent ${pagesPlaceholderId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    pageObjectIds.push(pageId);
  }

  objects[pagesPlaceholderId - 1] =
    `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>`;

  const catalogId = addObject(`<< /Type /Catalog /Pages ${pagesPlaceholderId} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  objects.forEach((body, idx) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${idx + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

/**
 * Ejecuta la generación de PDFs en `public/cv/` salvo cuando el perfil usa modo manual.
 */
function main(): void {
  const repository = new JsonContentRepository();
  const content = repository.getAll();

  if (content.profile.cvPdf?.mode === 'manual') {
    console.log(
      `ℹ️  Modo manual de CV activo (${content.profile.cvPdf.path}); se omite la generación automática.`,
    );
    return;
  }

  const targets: ReadonlyArray<{ locale: Locale; publicPath: string }> = [
    { locale: 'es', publicPath: DEFAULT_CV_PDF_ES },
    { locale: 'en', publicPath: DEFAULT_CV_PDF_EN },
  ];

  for (const target of targets) {
    const outPath = path.join(process.cwd(), 'public', target.publicPath.replace(/^\/+/, ''));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const pdfBuffer = buildPdfBuffer(buildResumeLines(content, target.locale));
    fs.writeFileSync(outPath, pdfBuffer);
  }

  console.log('✅ Archivos PDF del CV generados correctamente en public/cv/.');
}

main();
