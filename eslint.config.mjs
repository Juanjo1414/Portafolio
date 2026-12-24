/**
 * Configuración de ESLint (flat config) para JuanjoOS.
 *
 * Combina cuatro pilares:
 * 1. Reglas oficiales de Next.js, Core Web Vitals, TypeScript y accesibilidad (`jsx-a11y`).
 * 2. Fronteras arquitectónicas (`eslint-plugin-boundaries` v7) que impiden romper la
 *    arquitectura por capas definida en `AGENTS.md` (sección 4).
 * 3. Documentación obligatoria (`eslint-plugin-jsdoc`) en los símbolos exportados
 *    para mantener el código autoexplicativo (`AGENTS.md`, sección 6.1).
 * 4. Compatibilidad con Prettier (`eslint-config-prettier`) al final.
 */

import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import jsdoc from 'eslint-plugin-jsdoc';

/**
 * Helper breve para construir selectores de elementos locales en `boundaries/dependencies`.
 *
 * @param type  Tipo de capa arquitectónica declarada en `boundaries/elements`.
 * @returns Selector compatible con `eslint-plugin-boundaries` v7.
 */
const toType = (type) => ({ to: { element: { type } } });

const config = [
  {
    ignores: [
      '.next/**',
      '.open-next/**',
      '.wrangler/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'public/**',
      'content/schemas/**',
      'next-env.d.ts',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypeScript,
  {
    name: 'juanjo-os/architecture-boundaries',
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}'],
    plugins: {
      boundaries,
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
      'boundaries/include': ['src/**/*', 'content/**/*'],
      'boundaries/elements': [
        { type: 'test', pattern: 'src/test', partialMatch: false },
        { type: 'app', pattern: 'src/app', partialMatch: false },
        { type: 'config', pattern: 'src/config', partialMatch: false },
        { type: 'core', pattern: 'src/core', partialMatch: false },
        { type: 'infrastructure', pattern: 'src/infrastructure', partialMatch: false },
        { type: 'stores', pattern: 'src/stores', partialMatch: false },
        {
          type: 'feature-app',
          pattern: 'src/features/apps/*',
          partialMatch: false,
          capture: ['appName'],
        },
        {
          type: 'feature',
          pattern: 'src/features/!(apps)',
          partialMatch: false,
          capture: ['featureName'],
        },
        { type: 'shared', pattern: 'src/shared', partialMatch: false },
        { type: 'content', pattern: 'content', partialMatch: false },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            // Permitir dependencias externas (paquetes npm) por defecto; `core` las restringe aparte.
            {
              allow: [{ to: { origin: 'external' } }],
            },
            // Permitir módulos nativos de Node.js donde corresponda (ej. infraestructura/app).
            {
              from: { element: [{ type: 'app' }, { type: 'infrastructure' }, { type: 'test' }] },
              allow: [{ to: { origin: 'core' } }],
            },
            {
              from: { element: { type: 'core' } },
              allow: [toType('core')],
            },
            {
              from: { element: { type: 'infrastructure' } },
              allow: [
                toType('core'),
                toType('infrastructure'),
                toType('content'),
                toType('config'),
              ],
            },
            {
              from: { element: { type: 'stores' } },
              allow: [toType('core'), toType('stores'), toType('config'), toType('shared')],
            },
            {
              from: { element: { type: 'shared' } },
              allow: [toType('core'), toType('shared'), toType('config')],
            },
            {
              from: { element: { type: 'feature' } },
              allow: [
                toType('core'),
                toType('stores'),
                toType('shared'),
                toType('config'),
                // Dentro de la misma feature puede importar archivos internos
                {
                  to: {
                    element: {
                      type: 'feature',
                      captured: { featureName: '{{ from.captured.featureName }}' },
                    },
                  },
                },
                // De otras features solo su punto de entrada público (`index.ts`)
                {
                  to: {
                    element: {
                      type: 'feature',
                      internalPath: 'index.{ts,tsx}',
                    },
                  },
                },
                {
                  to: {
                    element: {
                      type: 'feature-app',
                      internalPath: 'index.{ts,tsx}',
                    },
                  },
                },
              ],
            },
            {
              from: { element: { type: 'feature-app' } },
              allow: [
                toType('core'),
                toType('stores'),
                toType('shared'),
                toType('config'),
                // Dentro de la misma app puede importar archivos internos
                {
                  to: {
                    element: {
                      type: 'feature-app',
                      captured: { appName: '{{ from.captured.appName }}' },
                    },
                  },
                },
                // De otras features solo su punto de entrada público (`index.ts`)
                {
                  to: {
                    element: {
                      type: 'feature',
                      internalPath: 'index.{ts,tsx}',
                    },
                  },
                },
              ],
            },
            {
              from: { element: { type: 'config' } },
              allow: [
                toType('core'),
                toType('shared'),
                toType('config'),
                {
                  to: {
                    element: {
                      type: 'feature',
                      internalPath: 'index.{ts,tsx}',
                    },
                  },
                },
                {
                  to: {
                    element: {
                      type: 'feature-app',
                      internalPath: 'index.{ts,tsx}',
                    },
                  },
                },
              ],
            },
            {
              from: { element: { type: 'app' } },
              allow: [
                toType('app'),
                toType('config'),
                toType('core'),
                toType('infrastructure'),
                toType('stores'),
                toType('feature'),
                toType('feature-app'),
                toType('shared'),
                toType('content'),
              ],
            },
            {
              from: { element: { type: 'test' } },
              allow: [
                toType('test'),
                toType('app'),
                toType('config'),
                toType('core'),
                toType('infrastructure'),
                toType('stores'),
                toType('feature'),
                toType('feature-app'),
                toType('shared'),
                toType('content'),
              ],
            },
          ],
        },
      ],
    },
  },
  {
    name: 'juanjo-os/core-purity',
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      // Defensa en profundidad: `src/core` debe ser TypeScript puro sin React, Next ni stores.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message: 'src/core debe permanecer puro: no puede importar React.',
            },
            {
              name: 'react-dom',
              message: 'src/core debe permanecer puro: no puede importar react-dom.',
            },
            {
              name: 'zustand',
              message: 'src/core debe permanecer puro: no puede importar Zustand.',
            },
          ],
          patterns: [
            {
              group: ['next', 'next/*'],
              message: 'src/core debe permanecer puro: no puede importar módulos de Next.js.',
            },
            {
              group: ['@/features/*', '@/stores/*', '@/infrastructure/*', '@/app/*'],
              message: 'src/core no puede depender de capas externas.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'juanjo-os/code-quality',
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
    },
  },
  {
    name: 'juanjo-os/jsdoc-public-api',
    files: [
      'src/core/**/*.{ts,tsx}',
      'src/infrastructure/**/*.{ts,tsx}',
      'src/stores/**/*.{ts,tsx}',
      'src/shared/**/*.{ts,tsx}',
      'src/config/**/*.{ts,tsx}',
      'src/features/**/*.{ts,tsx}',
    ],
    ignores: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    plugins: {
      jsdoc,
    },
    rules: {
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: true,
            ArrowFunctionExpression: true,
            FunctionExpression: true,
            ClassDeclaration: true,
          },
          contexts: [
            'ExportNamedDeclaration > TSInterfaceDeclaration',
            'ExportNamedDeclaration > TSTypeAliasDeclaration',
          ],
        },
      ],
      'jsdoc/require-description': ['error', { contexts: ['any'] }],
    },
  },
  {
    name: 'juanjo-os/scripts-relaxations',
    files: ['scripts/**/*.{ts,tsx}'],
    rules: {
      'no-console': 'off',
    },
  },
  prettierConfig,
];

export default config;
