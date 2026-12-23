/**
 * Configuración de lint-staged para el hook `pre-commit`.
 *
 * Ejecuta ESLint (`--fix`) y Prettier únicamente sobre los archivos en stage.
 * Cuando se editan archivos de `content/` y el validador existe, también corre
 * `pnpm content:validate` antes de permitir el commit.
 */

import fs from 'node:fs';

const config = {
  '*.{ts,tsx,js,mjs}': ['eslint --fix', 'prettier --write'],
  '*.{css,md,yml,yaml}': ['prettier --write'],
  '*.json': ['prettier --write'],
  'content/**/*.json': () => {
    const commands = ['prettier --write'];
    if (fs.existsSync('scripts/validate-content.ts')) {
      commands.push('pnpm content:validate');
    }
    return commands;
  },
};

export default config;
