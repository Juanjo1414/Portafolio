/**
 * Orquestador portable del paso `prebuild` (Windows y Linux).
 *
 * Ejecuta en secuencia la validación de contenido (`validate-content.ts`) y la
 * generación de PDFs del CV (`generate-cv-pdf.ts`) sin depender de operadores
 * de shell específicos como `&&`.
 */

import { spawnSync } from 'node:child_process';
import path from 'node:path';

const SCRIPTS = ['scripts/validate-content.ts', 'scripts/generate-cv-pdf.ts'] as const;

/**
 * Lanza cada script TypeScript con `tsx` y detiene el build si alguno falla.
 */
function main(): void {
  const tsxBin = path.join(
    process.cwd(),
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'tsx.cmd' : 'tsx',
  );

  for (const script of SCRIPTS) {
    const result = spawnSync(tsxBin, [script], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    if (result.status !== 0) {
      process.exit(result.status ?? 1);
    }
  }
}

main();
