/**
 * Orquestador portable del paso `prebuild` (Windows y Linux).
 *
 * Ejecuta en secuencia la validación de contenido (`validate-content.ts`) y la
 * generación de PDFs del CV (`generate-cv-pdf.ts`) invocando directamente a
 * Node (`process.execPath`) con `shell: false`, evitando fallos por espacios en
 * rutas de Windows (como `OneDrive - Universidad EIA`) y operadores de shell.
 */

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const tsxCliPath = require.resolve('tsx/cli');

const SCRIPTS = ['scripts/validate-content.ts', 'scripts/generate-cv-pdf.ts'] as const;

/**
 * Ejecuta cada script TypeScript en orden y detiene el build si alguno falla.
 */
function main(): void {
  for (const script of SCRIPTS) {
    const result = spawnSync(process.execPath, [tsxCliPath, script], {
      stdio: 'inherit',
      shell: false,
    });

    if (result.status !== 0) {
      process.exit(result.status ?? 1);
    }
  }
}

main();
