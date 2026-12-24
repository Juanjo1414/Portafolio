/**
 * Convierte el contenido del portafolio en las líneas del PDF de la hoja de vida.
 *
 * Usa los mismos datos, títulos y formato de fechas que la página `/cv`.
 */

import { CV_LABELS } from '../../src/core/content/cv-labels';
import {
  getSkillsByGroup,
  getSortedEducation,
  getSortedExperience,
  getSortedProjects,
  resolveLocalized,
} from '../../src/core/content/selectors';
import type { Locale, LocalizedText, PortfolioContent } from '../../src/core/content/types';
import { formatDateRange, formatYearMonth } from '../../src/shared/lib/format-date';
import type { PdfLine } from './pdf-writer';

/** Caracteres que caben a lo ancho con letra de 9 puntos. */
const MAX_CHARS = 114;

/**
 * Parte un texto largo en renglones.
 *
 * @param text      Texto a partir.
 * @param maxChars  Máximo de caracteres por renglón.
 * @returns Renglones en orden.
 */
function wrapText(text: string, maxChars = MAX_CHARS): string[] {
  const lines: string[] = [];
  for (const word of text.trim().split(/\s+/)) {
    const current = lines[lines.length - 1];
    if (current !== undefined && `${current} ${word}`.length <= maxChars) {
      lines[lines.length - 1] = `${current} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

const sectionTitle = (text: string): PdfLine => ({
  text,
  bold: true,
  size: 11.5,
  spaceBefore: 13,
  underline: true,
  keepWithNext: true,
});

const entryTitle = (text: string): PdfLine => ({
  text,
  bold: true,
  size: 9.5,
  spaceBefore: 6,
  keepWithNext: true,
});

const paragraph = (text: string): PdfLine[] =>
  wrapText(text).map((line) => ({ text: line, size: 9, spaceBefore: 2 }));

const bullet = (text: string): PdfLine[] =>
  wrapText(text, MAX_CHARS - 4).map((line, index) => ({
    text: `${index === 0 ? '• ' : '   '}${line}`,
    size: 9,
    spaceBefore: 2,
  }));

/**
 * Construye todas las líneas de la hoja de vida en un idioma.
 *
 * @param content  Contenido completo y validado.
 * @param locale   Idioma del documento.
 * @returns Líneas en orden de lectura.
 */
export function buildResumeLines(content: PortfolioContent, locale: Locale): PdfLine[] {
  const { profile } = content;
  const labels = CV_LABELS[locale];
  const text = (value: LocalizedText | string): string => resolveLocalized(value, locale);
  const withoutProtocol = (url: string): string => url.replace(/^https:\/\/(www\.)?/, '');

  return [
    { text: profile.fullName, bold: true, size: 19, spaceBefore: 0 },
    { text: text(profile.headline), size: 10, spaceBefore: 5 },
    {
      text: [
        profile.location,
        profile.email,
        withoutProtocol(profile.links.linkedin),
        withoutProtocol(profile.links.github),
      ].join('  |  '),
      size: 8.5,
      spaceBefore: 4,
    },

    sectionTitle(labels.summary),
    ...paragraph(text(profile.summary)),

    sectionTitle(labels.experience),
    ...getSortedExperience(content.experience).flatMap((item) => [
      entryTitle(
        `${text(item.role)}, ${item.organization} (${formatDateRange(item.startDate, item.endDate, locale)})`,
      ),
      ...paragraph(text(item.summary)),
      ...item.highlights.flatMap((highlight) => bullet(text(highlight))),
    ]),

    sectionTitle(labels.projects),
    ...getSortedProjects(content.projects)
      .filter((project) => project.featured)
      .flatMap((project) => [
        entryTitle(`${project.title} (${project.stack.join(', ')})`),
        ...paragraph(text(project.summary)),
        ...project.highlights.flatMap((highlight) => bullet(text(highlight))),
      ]),

    sectionTitle(labels.education),
    ...getSortedEducation(content.education).flatMap((item) => [
      entryTitle(
        `${text(item.degree)}, ${item.institution} (${formatDateRange(item.startDate, item.endDate, locale)})`,
      ),
      ...(item.status ? paragraph(text(item.status)) : []),
      ...item.highlights.flatMap((highlight) => bullet(text(highlight))),
    ]),

    sectionTitle(labels.skills),
    ...getSkillsByGroup(content.skills).flatMap((group) =>
      paragraph(`${text(group.name)}: ${group.items.map((item) => text(item.name)).join(', ')}`),
    ),

    sectionTitle(labels.certifications),
    ...content.certifications.flatMap((item) =>
      paragraph(
        `${text(item.title)}, ${text(item.issuer)}${item.date ? ` (${formatYearMonth(item.date, locale)})` : ''}`,
      ),
    ),

    sectionTitle(labels.languages),
    ...paragraph(profile.languages.map((l) => `${text(l.name)}: ${text(l.level)}`).join('  |  ')),
  ];
}
