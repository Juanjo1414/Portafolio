/**
 * Validador integral de contenido del portafolio (`pnpm content:validate`).
 *
 * Comprueba todos los archivos de `content/*.json` antes de cada commit, en CI
 * y antes de `pnpm build`:
 * 1. Existencia, sintaxis JSON y cumplimiento estricto de los esquemas Zod
 *    (incluyendo coherencia de fechas `endDate >= startDate` y slugs únicos).
 * 2. Existencia física en `public/` de cada imagen o archivo referenciado
 *    (foto de perfil, portadas de proyectos, galerías y PDF manual si aplica).
 * 3. Aviso de datos pendientes (`TODO(juan)`) y de textos sin traducir al inglés.
 */

import fs from 'node:fs';
import path from 'node:path';
import type { z } from 'zod';
import {
  CertificationsFileSchema,
  EducationFileSchema,
  ExperienceFileSchema,
  ProfileSchema,
  ProjectsFileSchema,
  SiteGuideFileSchema,
  SkillsFileSchema,
} from '../src/core/content/schemas';
import type { Profile, Project } from '../src/core/content/types';

const ROOT_DIR = process.cwd();
const CONTENT_DIR = path.join(ROOT_DIR, 'content');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

interface ValidationTarget<T> {
  fileName: string;
  schema: z.ZodType<T>;
}

/**
 * Verifica que una ruta pública (ej. `/images/profile.svg`) resuelva de forma segura
 * dentro de `public/` y que el archivo exista físicamente en disco.
 *
 * @param assetPath  Ruta pública que comienza por `/`.
 * @returns `true` si el archivo existe y no intenta salir de `public/`.
 */
function publicAssetExists(assetPath: string): boolean {
  const relativePath = assetPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relativePath);
  const normalizedPublic = path.resolve(PUBLIC_DIR);

  // Evita cualquier intento de path traversal fuera de `public/`.
  if (!resolved.startsWith(`${normalizedPublic}${path.sep}`)) {
    return false;
  }

  return fs.existsSync(resolved) && fs.statSync(resolved).isFile();
}

/**
 * Busca recursivamente cadenas con `TODO(juan)` y textos sin traducción al inglés.
 *
 * @param value     Valor JSON actual a inspeccionar.
 * @param fileName  Archivo de origen para construir un aviso accionable.
 * @param keyPath   Ruta acumulada del campo dentro del JSON.
 * @param warnings  Colección donde se acumulan los avisos encontrados.
 */
function collectPendingData(
  value: unknown,
  fileName: string,
  keyPath: string,
  warnings: string[],
): void {
  if (typeof value === 'string') {
    if (value.includes('TODO(juan)')) {
      warnings.push(`content/${fileName} → ${keyPath}: ${value}`);
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      collectPendingData(item, fileName, `${keyPath}[${index}]`, warnings);
    });
    return;
  }

  if (value !== null && typeof value === 'object') {
    // Sin `en`, la hoja de vida en inglés mostraría este texto en español.
    if ('es' in value && !('en' in value)) {
      warnings.push(`content/${fileName} → ${keyPath}: falta la traducción al inglés`);
    }
    for (const [key, nested] of Object.entries(value)) {
      const nextPath = keyPath ? `${keyPath}.${key}` : key;
      collectPendingData(nested, fileName, nextPath, warnings);
    }
  }
}

/**
 * Lee y valida un archivo de contenido devolviendo su resultado o acumulando errores.
 *
 * @param target    Definición de archivo y esquema Zod a aplicar.
 * @param errors    Arreglo donde se registran los errores encontrados.
 * @param warnings  Arreglo donde se registran los `TODO(juan)` pendientes.
 * @returns Los datos validados si tuvo éxito, o `null` si hubo errores.
 */
function validateFile<T>(
  target: ValidationTarget<T>,
  errors: string[],
  warnings: string[],
): T | null {
  const filePath = path.join(CONTENT_DIR, target.fileName);
  if (!fs.existsSync(filePath)) {
    errors.push(`[Archivo faltante] content/${target.fileName} no existe.`);
    return null;
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'JSON inválido';
    errors.push(`[JSON inválido] content/${target.fileName}: ${reason}`);
    return null;
  }

  collectPendingData(rawJson, target.fileName, '', warnings);

  const parsed = target.schema.safeParse(rawJson);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const fieldPath = issue.path.length > 0 ? issue.path.join('.') : '(raíz)';
      errors.push(`[Esquema] content/${target.fileName} → ${fieldPath}: ${issue.message}`);
    }
    return null;
  }

  return parsed.data;
}

/**
 * Valida la existencia de los archivos estáticos referenciados en perfil y proyectos.
 *
 * @param profile   Perfil validado (si superó el esquema).
 * @param projects  Lista de proyectos validados (si superó el esquema).
 * @param errors    Arreglo donde se registran activos faltantes.
 */
function validateReferencedAssets(
  profile: Profile | null,
  projects: Project[] | null,
  errors: string[],
): void {
  if (profile) {
    if (!publicAssetExists(profile.photo)) {
      errors.push(
        `[Activo faltante] content/profile.json → photo: no existe public${profile.photo}`,
      );
    }
    if (profile.cvPdf?.mode === 'manual' && !publicAssetExists(profile.cvPdf.path)) {
      errors.push(
        `[Activo faltante] content/profile.json → cvPdf.path: no existe public${profile.cvPdf.path}`,
      );
    }
  }

  if (projects) {
    for (const project of projects) {
      if (!publicAssetExists(project.cover)) {
        errors.push(
          `[Activo faltante] content/projects.json → ${project.slug}.cover: no existe public${project.cover}`,
        );
      }
      for (const imagePath of project.gallery) {
        if (!publicAssetExists(imagePath)) {
          errors.push(
            `[Activo faltante] content/projects.json → ${project.slug}.gallery: no existe public${imagePath}`,
          );
        }
      }
    }
  }
}

/**
 * Ejecuta la validación completa del contenido y muestra un resumen legible.
 */
function main(): void {
  const errors: string[] = [];
  const warnings: string[] = [];

  const profile = validateFile(
    { fileName: 'profile.json', schema: ProfileSchema },
    errors,
    warnings,
  );
  const projectsFile = validateFile(
    { fileName: 'projects.json', schema: ProjectsFileSchema },
    errors,
    warnings,
  );
  validateFile({ fileName: 'experience.json', schema: ExperienceFileSchema }, errors, warnings);
  validateFile({ fileName: 'education.json', schema: EducationFileSchema }, errors, warnings);
  validateFile({ fileName: 'skills.json', schema: SkillsFileSchema }, errors, warnings);
  validateFile(
    { fileName: 'certifications.json', schema: CertificationsFileSchema },
    errors,
    warnings,
  );
  validateFile({ fileName: 'site-guide.json', schema: SiteGuideFileSchema }, errors, warnings);

  validateReferencedAssets(profile, projectsFile?.items ?? null, errors);

  // Al publicar (`--strict`) una nota pendiente es un error: la vería cualquier visitante.
  if (process.argv.includes('--strict')) {
    errors.push(...warnings.map((warning) => `[Dato pendiente] ${warning}`));
  } else if (warnings.length > 0) {
    console.warn(`⚠️  Hay ${warnings.length} dato(s) pendientes:`);
    for (const warning of warnings) {
      console.warn(`   - ${warning}`);
    }
  }

  if (errors.length > 0) {
    console.error('\n❌ La validación del contenido falló:\n');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    console.error(
      `\nTotal: ${errors.length} error(es). Corrige los archivos de content/ y reintenta.`,
    );
    process.exit(1);
  }

  console.log('✅ Todo el contenido en content/ y sus activos en public/ son válidos.');
}

main();
