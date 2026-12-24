/**
 * Configuración de Commitlint con Conventional Commits y el tipo `content`.
 *
 * Garantiza que el historial público del repositorio siga el formato
 * `tipo(alcance): descripción en imperativo` (AGENTS.md, sección 9).
 */

const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'refactor',
        'test',
        'docs',
        'style',
        'perf',
        'build',
        'ci',
        'chore',
        'revert',
        'content',
      ],
    ],
    'subject-case': [0],
  },
};

export default config;
