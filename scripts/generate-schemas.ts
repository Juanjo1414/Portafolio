/**
 * Generador de archivos JSON Schema desde los esquemas Zod (`pnpm content:schemas`).
 *
 * Convierte los esquemas definidos en `src/core/content/schemas.ts` en archivos
 * `content/schemas/*.schema.json` compatibles con VS Code. Así, al editar cualquier
 * archivo de `content/*.json`, el editor ofrece autocompletado y marca errores en vivo.
 *
 * Los archivos generados en `content/schemas/` NO deben editarse a mano.
 */

import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  CertificationsFileSchema,
  EducationFileSchema,
  ExperienceFileSchema,
  ProfileSchema,
  ProjectsFileSchema,
  SiteGuideFileSchema,
  SkillsFileSchema,
} from '../src/core/content/schemas';

const OUTPUT_DIR = path.join(process.cwd(), 'content', 'schemas');

const SCHEMA_TARGETS: ReadonlyArray<{ fileName: string; schema: z.ZodType; title: string }> = [
  { fileName: 'profile.schema.json', schema: ProfileSchema, title: 'JuanjoOS — Perfil' },
  { fileName: 'projects.schema.json', schema: ProjectsFileSchema, title: 'JuanjoOS — Proyectos' },
  {
    fileName: 'experience.schema.json',
    schema: ExperienceFileSchema,
    title: 'JuanjoOS — Experiencia',
  },
  {
    fileName: 'education.schema.json',
    schema: EducationFileSchema,
    title: 'JuanjoOS — Educación',
  },
  { fileName: 'skills.schema.json', schema: SkillsFileSchema, title: 'JuanjoOS — Habilidades' },
  {
    fileName: 'certifications.schema.json',
    schema: CertificationsFileSchema,
    title: 'JuanjoOS — Certificaciones',
  },
  {
    fileName: 'site-guide.schema.json',
    schema: SiteGuideFileSchema,
    title: 'JuanjoOS — Guía del sitio',
  },
];

/**
 * Genera todos los archivos JSON Schema en `content/schemas/`.
 */
function main(): void {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  for (const target of SCHEMA_TARGETS) {
    const jsonSchema = z.toJSONSchema(target.schema, { target: 'draft-7' });
    const enriched = {
      ...jsonSchema,
      title: target.title,
      $comment:
        'Archivo generado automáticamente por scripts/generate-schemas.ts. No editar a mano.',
    };

    const outputPath = path.join(OUTPUT_DIR, target.fileName);
    fs.writeFileSync(outputPath, `${JSON.stringify(enriched, null, 2)}\n`, 'utf8');
  }

  console.log(`✅ Generados ${SCHEMA_TARGETS.length} esquemas JSON en content/schemas/.`);
}

main();
