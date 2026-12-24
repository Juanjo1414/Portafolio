/**
 * Generador de la hoja de vida en PDF (`pnpm cv:pdf`).
 *
 * Lee los datos validados de `content/*.json` y escribe un PDF en español y otro
 * en inglés en `public/cv/`. Si `profile.json` define `"cvPdf": { "mode": "manual" }`,
 * respeta el archivo que se haya subido a mano y no genera nada.
 *
 * El armado del texto está en `cv-pdf/resume-lines.ts` y el formato PDF en
 * `cv-pdf/pdf-writer.ts`.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_CV_PDF_EN,
  DEFAULT_CV_PDF_ES,
  resolveLocalized,
} from '../src/core/content/selectors';
import type { Locale } from '../src/core/content/types';
import { contentRepository } from '../src/infrastructure/content/json-content-repository';
import { buildPdf } from './cv-pdf/pdf-writer';
import { buildResumeLines } from './cv-pdf/resume-lines';

/**
 * Ejecuta la generación de PDFs en `public/cv/` salvo cuando el perfil usa modo manual.
 */
function main(): void {
  const content = contentRepository.getAll();

  if (content.profile.cvPdf?.mode === 'manual') {
    console.log(
      `ℹ️  Modo manual de CV activo (${content.profile.cvPdf.path}); se omite la generación automática.`,
    );
    return;
  }

  const targets: ReadonlyArray<{ locale: Locale; publicPath: string; title: string }> = [
    { locale: 'es', publicPath: DEFAULT_CV_PDF_ES, title: 'Hoja de vida' },
    { locale: 'en', publicPath: DEFAULT_CV_PDF_EN, title: 'Resume' },
  ];

  for (const target of targets) {
    const outPath = path.join(process.cwd(), 'public', target.publicPath.replace(/^\/+/, ''));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const pdf = buildPdf(buildResumeLines(content, target.locale), {
      title: `${content.profile.fullName} - ${target.title}`,
      author: content.profile.fullName,
      keywords: content.profile.specialties
        .map((item) => resolveLocalized(item, target.locale))
        .join(', '),
      language: target.locale,
    });
    fs.writeFileSync(outPath, pdf);
  }

  console.log('✅ Archivos PDF del CV generados correctamente en public/cv/.');
}

main();
