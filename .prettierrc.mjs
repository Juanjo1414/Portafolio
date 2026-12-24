/**
 * Configuración de Prettier para mantener un formato homogéneo en todo el repo.
 *
 * Incluye `prettier-plugin-tailwindcss` para ordenar automáticamente las clases
 * utilitarias de Tailwind según el orden oficial recomendado.
 */

/** @type {import('prettier').Config} */
const config = {
  semi: true,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  tabWidth: 2,
  endOfLine: 'lf',
  plugins: ['prettier-plugin-tailwindcss'],
};

export default config;
