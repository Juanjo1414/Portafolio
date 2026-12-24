/**
 * Verificador automático de documentación del código (`pnpm docs:check`).
 *
 * Garantiza que el repositorio cumpla la regla de "código autoexplicativo"
 * definida en `AGENTS.md` (sección 6.1) y `docs/PLAN_IMPLEMENTACION.md` (5.4):
 * 1. Todo archivo `.ts` o `.tsx` en `src/`, `scripts/` y `e2e/` debe comenzar
 *    con un comentario de cabecera (`/** ... *\/`) que explique su propósito.
 * 2. Toda carpeta arquitectónica existente (`src`, `src/core`, `src/features`,
 *    `src/infrastructure`, `src/stores`, `src/shared`, `content`, `scripts`,
 *    `e2e`), así como cada feature y cada app dentro de `src/features/`, debe
 *    tener su propio `README.md`.
 *
 * Se ejecuta en local y en el job de calidad del CI.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();

/** Carpetas cuyo código fuente debe llevar comentario de cabecera obligatorio. */
const SOURCE_ROOTS = ['src', 'scripts', 'e2e'] as const;

/** Carpetas principales que deben tener `README.md` en cuanto existan en el repo. */
const DOCUMENTED_DIRS = [
  'src',
  'src/core',
  'src/features',
  'src/infrastructure',
  'src/stores',
  'src/shared',
  'content',
  'scripts',
  'e2e',
] as const;

/** Extensiones inspeccionadas para validar comentarios de cabecera. */
const CODE_EXTENSIONS = new Set(['.ts', '.tsx']);

/** Archivos excluidos de la verificación (generados automáticamente). */
const IGNORED_SUFFIXES = ['.d.ts'];

/**
 * Recorre recursivamente un directorio y devuelve las rutas de archivos `.ts` / `.tsx`.
 *
 * @param dir  Directorio absoluto desde donde iniciar la búsqueda.
 * @returns Lista ordenada de rutas absolutas de archivos de código.
 */
function collectCodeFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') {
      continue;
    }

    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectCodeFiles(fullPath));
      continue;
    }

    const ext = path.extname(entry.name);
    const isIgnored = IGNORED_SUFFIXES.some((suffix) => entry.name.endsWith(suffix));
    if (CODE_EXTENSIONS.has(ext) && !isIgnored) {
      results.push(fullPath);
    }
  }

  return results.sort();
}

/**
 * Comprueba si un archivo comienza con un comentario de cabecera JSDoc útil.
 *
 * Permite que antes del comentario aparezca un shebang (`#!/usr/bin/env ...`) o
 * una directiva de Next.js (`'use client';` / `'use server';`), porque en esos
 * casos el estándar exige que vayan en la primera línea del archivo.
 *
 * @param content  Contenido completo del archivo en UTF-8.
 * @returns `true` si existe una cabecera JSDoc descriptiva al inicio.
 */
function hasValidHeaderComment(content: string): boolean {
  let normalized = content.replace(/^\uFEFF/, '').trimStart();

  // Permitir shebang en scripts ejecutables
  if (normalized.startsWith('#!')) {
    const firstNewline = normalized.indexOf('\n');
    normalized = firstNewline === -1 ? '' : normalized.slice(firstNewline + 1).trimStart();
  }

  // Permitir directivas 'use client' o 'use server' antes de la cabecera
  const directiveMatch = /^(['"])use (client|server)\1;?\s*/.exec(normalized);
  if (directiveMatch) {
    normalized = normalized.slice(directiveMatch[0].length).trimStart();
  }

  if (!normalized.startsWith('/**')) {
    return false;
  }

  const endIndex = normalized.indexOf('*/');
  if (endIndex === -1) {
    return false;
  }

  const commentBody = normalized
    .slice(3, endIndex)
    .replace(/^\s*\*\s?/gm, '')
    .trim();

  return commentBody.length >= 20;
}

/**
 * Recopila las carpetas que requieren un `README.md` según las reglas del proyecto.
 *
 * @returns Lista de rutas relativas de carpetas que deben estar documentadas.
 */
function collectRequiredReadmeDirs(): string[] {
  const dirs = new Set<string>();

  for (const relDir of DOCUMENTED_DIRS) {
    const absDir = path.join(ROOT_DIR, relDir);
    if (fs.existsSync(absDir) && fs.statSync(absDir).isDirectory()) {
      dirs.add(relDir);
    }
  }

  // Cada feature en `src/features/<feature>` y cada app en `src/features/apps/<app>`
  const featuresDir = path.join(ROOT_DIR, 'src/features');
  if (fs.existsSync(featuresDir)) {
    for (const entry of fs.readdirSync(featuresDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name === 'apps') {
        const appsDir = path.join(featuresDir, 'apps');
        for (const appEntry of fs.readdirSync(appsDir, { withFileTypes: true })) {
          if (appEntry.isDirectory()) {
            dirs.add(path.posix.join('src/features/apps', appEntry.name));
          }
        }
      } else {
        dirs.add(path.posix.join('src/features', entry.name));
      }
    }
  }

  return Array.from(dirs).sort();
}

/**
 * Ejecuta todas las comprobaciones de documentación y reporta errores claros.
 */
function main(): void {
  const errors: string[] = [];

  for (const root of SOURCE_ROOTS) {
    const files = collectCodeFiles(path.join(ROOT_DIR, root));
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      if (!hasValidHeaderComment(content)) {
        const relPath = path.relative(ROOT_DIR, file).split(path.sep).join('/');
        errors.push(
          `[Cabecera faltante] ${relPath} debe empezar con un comentario /** ... */ que explique qué hace el archivo.`,
        );
      }
    }
  }

  for (const relDir of collectRequiredReadmeDirs()) {
    const readmePath = path.join(ROOT_DIR, relDir, 'README.md');
    if (!fs.existsSync(readmePath)) {
      errors.push(
        `[README faltante] La carpeta "${relDir}" necesita un ${relDir}/README.md explicando qué hay y para qué sirve.`,
      );
      continue;
    }

    const readmeContent = fs.readFileSync(readmePath, 'utf8').trim();
    if (readmeContent.length < 30) {
      errors.push(
        `[README vacío] ${relDir}/README.md es demasiado corto; explica qué contiene la carpeta y por dónde empezar.`,
      );
    }
  }

  if (errors.length > 0) {
    console.error('❌ Verificación de documentación fallida:\n');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    console.error(
      `\nTotal: ${errors.length} problema(s). Consulta AGENTS.md (sección 6.1) para ver el formato esperado.`,
    );
    process.exit(1);
  }

  console.log('✅ Documentación de código y READMEs por carpeta verificados correctamente.');
}

main();
