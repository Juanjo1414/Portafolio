/**
 * Convierte el contenido del portafolio en las líneas del PDF de la hoja de vida.
 *
 * Usa los mismos datos, títulos y formato de fechas que la página `/cv`, con la
 * estructura que leen bien los sistemas de selección de personal (ATS): una
 * columna, títulos de sección habituales y palabras clave escritas como texto.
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
import { CONTENT_WIDTH, type PdfLine, type PdfRun } from './pdf-writer';
import { wrapRuns } from './wrap-text';

const BODY_SIZE = 10;
const BULLET_INDENT = 10;

const sectionTitle = (text: string): PdfLine => ({
  runs: [{ text, style: 'bold' }],
  size: 12,
  spaceBefore: 9,
  underline: true,
  keepWithNext: true,
});

/** Título en negrita con su fecha a la derecha. */
const entryTitle = (text: string, date: string): PdfLine => ({
  runs: [{ text, style: 'bold' }],
  right: { text: date, style: 'italic' },
  size: BODY_SIZE,
  spaceBefore: 4,
  keepWithNext: true,
});

/** Renglón en cursiva bajo el título, con un dato opcional a la derecha. */
const entrySubtitle = (text: string, right?: PdfRun): PdfLine => ({
  runs: [{ text, style: 'italic' }],
  ...(right && { right }),
  size: BODY_SIZE,
  spaceBefore: 0,
  keepWithNext: true,
});

const paragraph = (...runs: PdfRun[]): PdfLine[] =>
  wrapRuns(runs, BODY_SIZE, CONTENT_WIDTH).map((line) => ({
    runs: line,
    size: BODY_SIZE,
    spaceBefore: 0,
  }));

const bullet = (text: string): PdfLine[] =>
  wrapRuns([{ text }], BODY_SIZE, CONTENT_WIDTH - BULLET_INDENT).map((line, index) => ({
    runs: index === 0 ? [{ text: '• ' }, ...line] : line,
    size: BODY_SIZE,
    spaceBefore: 0,
    // La viñeta ocupa 6 puntos: así los renglones siguientes quedan bajo el texto.
    indent: index === 0 ? BULLET_INDENT - 6 : BULLET_INDENT,
  }));

/** Une elementos con una barra que queda siempre entre dos de ellos. */
const joinRuns = (runs: readonly PdfRun[]): PdfRun[] =>
  runs.flatMap((run, index) => (index === 0 ? [run] : [{ text: '  |  ' }, run]));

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
  const webLink = (url: string): PdfRun => ({
    text: url.replace(/^https:\/\/(www\.)?/, ''),
    link: url,
  });

  return [
    {
      runs: [{ text: profile.fullName, style: 'bold' }],
      size: 22,
      spaceBefore: 0,
      centered: true,
    },
    {
      runs: joinRuns([
        { text: profile.location },
        { text: profile.email, link: `mailto:${profile.email}` },
      ]),
      size: 9.5,
      spaceBefore: 4,
      centered: true,
    },
    {
      runs: joinRuns([webLink(profile.links.linkedin), webLink(profile.links.github)]),
      size: 9.5,
      spaceBefore: 1,
      centered: true,
    },
    {
      runs: [{ text: text(profile.headline), style: 'italic' }],
      size: 9.5,
      spaceBefore: 2,
      centered: true,
    },

    sectionTitle(labels.summary),
    ...paragraph({ text: text(profile.summary) }),

    ...(profile.specialties.length > 0
      ? [
          sectionTitle(labels.specialties),
          ...paragraph({ text: profile.specialties.map(text).join(', ') }),
        ]
      : []),

    sectionTitle(labels.projects),
    ...getSortedProjects(content.projects)
      .filter((project) => project.featured)
      .flatMap((project) => [
        entryTitle(project.title, formatDateRange(project.startDate, project.endDate, locale)),
        entrySubtitle(
          text(project.role),
          project.links.demo ? webLink(project.links.demo) : undefined,
        ),
        ...paragraph({ text: text(project.summary) }),
        ...project.highlights.flatMap((highlight) => bullet(text(highlight))),
        ...paragraph(
          { text: `${labels.stack}:`, style: 'bold' },
          { text: project.stack.join(', ') },
        ),
      ]),

    sectionTitle(labels.experience),
    ...getSortedExperience(content.experience).flatMap((item) => [
      entryTitle(text(item.role), formatDateRange(item.startDate, item.endDate, locale)),
      entrySubtitle(item.organization),
      ...paragraph({ text: text(item.summary) }),
      ...item.highlights.flatMap((highlight) => bullet(text(highlight))),
    ]),

    sectionTitle(labels.education),
    ...getSortedEducation(content.education).flatMap((item) => [
      entryTitle(text(item.degree), formatDateRange(item.startDate, item.endDate, locale)),
      entrySubtitle(item.institution),
      ...(item.status ? paragraph({ text: text(item.status) }) : []),
      ...item.highlights.flatMap((highlight) => bullet(text(highlight))),
    ]),

    sectionTitle(labels.certifications),
    ...content.certifications.flatMap((item) =>
      bullet(
        `${text(item.title)}, ${text(item.issuer)}${item.date ? ` (${formatYearMonth(item.date, locale)})` : ''}`,
      ),
    ),

    sectionTitle(labels.skills),
    ...getSkillsByGroup(content.skills).flatMap((group) =>
      paragraph(
        { text: `${text(group.name)}:`, style: 'bold' },
        { text: group.items.map((item) => text(item.name)).join(', ') },
      ),
    ),

    sectionTitle(labels.languages),
    ...paragraph({
      text: profile.languages.map((item) => `${text(item.name)}: ${text(item.level)}`).join(' | '),
    }),
  ];
}
