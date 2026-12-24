/**
 * Pruebas del PDF de la hoja de vida: estructura legible por sistemas ATS.
 */

import { describe, expect, it } from 'vitest';
import { makePortfolioContent } from '@/test/factories';
import { measureText } from './font-metrics';
import { buildPdf, CONTENT_WIDTH } from './pdf-writer';
import { buildResumeLines } from './resume-lines';
import { wrapRuns } from './wrap-text';

const lineText = (runs: readonly { text: string }[]): string =>
  runs.map((run) => run.text).join('');

describe('PDF de la hoja de vida', () => {
  it('ordena las secciones con títulos habituales y sus palabras clave', () => {
    const lines = buildResumeLines(makePortfolioContent(), 'es').map((l) => lineText(l.runs));

    const sections = [
      'Perfil profesional',
      'Áreas de especialización',
      'Proyectos destacados',
      'Formación académica',
      'Habilidades técnicas',
    ].map((title) => lines.indexOf(title));
    expect(sections).not.toContain(-1);
    expect(sections).toEqual([...sections].sort((a, b) => a - b));
    expect(lines).toContain('Pruebas de software, SQL');
  });

  it('traduce los títulos y las palabras clave al inglés', () => {
    const lines = buildResumeLines(makePortfolioContent(), 'en').map((l) => lineText(l.runs));

    expect(lines).toContain('Areas of expertise');
    expect(lines).toContain('Software testing, SQL');
  });

  it('parte los textos largos sin salirse del ancho ni perder palabras', () => {
    const text = 'Integración de herramientas para análisis y automatización '.repeat(8).trim();
    const lines = wrapRuns([{ text: 'Etiqueta:', style: 'bold' }, { text }], 10, CONTENT_WIDTH);

    expect(lines.length).toBeGreaterThan(1);
    expect(lines.map(lineText).join(' ')).toBe(`Etiqueta: ${text}`);
    for (const runs of lines) {
      const width = runs.reduce(
        (sum, run) => sum + measureText(run.text, run.style ?? 'regular', 10),
        0,
      );
      expect(width).toBeLessThanOrEqual(CONTENT_WIDTH);
    }
  });

  it('escribe las tildes como texto y convierte los enlaces en zonas que se pueden pulsar', () => {
    const pdf = buildPdf(
      [{ runs: [{ text: 'Análisis', link: 'https://example.com' }], size: 10, spaceBefore: 0 }],
      { title: 'Hoja de vida', author: 'Persona', keywords: 'SQL', language: 'es' },
    ).toString('latin1');

    expect(pdf).toContain('(An\\341lisis) Tj');
    expect(pdf).toContain('/URI (https://example.com)');
  });
});
