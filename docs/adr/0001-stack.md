# ADR 0001 — Elección del stack tecnológico y versiones base

- **Estado:** Aceptado
- **Fecha:** 2026-12-23
- **Autor:** Juan José Jaramillo Mora

## Contexto

JuanjoOS necesita combinar dos objetivos exigentes en un mismo repositorio público evaluado por entrevistadores técnicos:

1. Una experiencia interactiva fluida tipo sistema operativo en el navegador (escritorio, ventanas, temas, asistente IA).
2. Una vista `/cv` rápida, accesible, imprimible y optimizada para SEO con generación automática de PDF y protección robusta en el servidor.

Además, el desarrollo ocurre en Windows 11 (PowerShell) y la integración continua corre en Linux (GitHub Actions), por lo que todas las herramientas y scripts deben ser 100 % portables.

## Decisión

Se adopta el siguiente stack con las versiones reales fijadas en `package.json`:

| Capa                | Herramienta                                                            | Versión instalada                        | Motivo principal                                                               |
| ------------------- | ---------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------ |
| Runtime y gestor    | Node.js LTS / pnpm                                                     | `24.22.1` (`.nvmrc`: `24`) / `11.24.0`   | Paridad local/CI y políticas estrictas de lockfile                             |
| Framework           | Next.js (App Router) + React                                           | `16.5.3` / `19.3.1`                      | SSR para `/cv`, SEO nativo, Route Handlers para `/api/chat`                    |
| Lenguaje            | TypeScript (`strict` + `noUncheckedIndexedAccess`)                     | `6.0.3`                                  | Seguridad de tipos y compatibilidad total con `eslint-config-next` (`< 6.1.0`) |
| Estilos             | Tailwind CSS v4 + CSS custom properties                                | `4.3.5`                                  | Tokens dinámicos para temas y acentos con mínimo CSS                           |
| Estado              | Zustand                                                                | `5.1.1`                                  | Adaptadores ligeros sobre lógica pura de `src/core`                            |
| Animaciones         | Motion                                                                 | `15.0.3`                                 | Transiciones de ventanas respetando `prefers-reduced-motion`                   |
| Íconos              | Lucide React                                                           | `1.96.0`                                 | Conjunto consistente, ligero y accesible                                       |
| Validación          | Zod                                                                    | `4.6.7`                                  | Validación en bordes + generación nativa de JSON Schema (`z.toJSONSchema`)     |
| Calidad y fronteras | ESLint + `eslint-plugin-boundaries` + `eslint-plugin-jsdoc` + Prettier | `9.39.5` / `7.4.5` / `65.9.2` / `3.10.3` | Cumplimiento mecánico de arquitectura por capas y documentación                |
| Pruebas unitarias   | Vitest + Testing Library + jsdom + coverage-v8                         | `5.1.2` / `16.3.3` / `31.3.0`            | Ejecución veloz en TypeScript con umbrales del 80 %                            |
| Pruebas E2E y A11y  | Playwright + `@axe-core/playwright`                                    | `1.66.1` / `4.14.1`                      | Flujos reales en escritorio y móvil más auditoría axe                          |
| Hooks Git           | Husky + lint-staged + commitlint                                       | `9.1.7` / `17.7.1` / `21.3.0`            | Calidad y Conventional Commits antes de cada commit/push                       |

## Nota técnica sobre la versión de TypeScript

Aunque TypeScript `7.x` ya se encontraba publicado en npm al momento de inicializar el proyecto, `eslint-config-next@16.5.3` y `typescript-eslint@8.77.0` declaran compatibilidad explícita con `typescript >= 4.8.4 < 6.1.0`. Por eso el proyecto empezó con `^5.9.3`.

**Actualización (2026-12-24):** se pasó a `^6.0.3`, que sigue dentro de ese rango. Lint, tipos, pruebas unitarias, build y pruebas E2E pasan con esa versión. TypeScript 7 queda fuera hasta que ambas herramientas lo admitan.

## Consecuencias

- **Positivas:** un solo proyecto cubre frontend interactivo, SSR para reclutadores y backend serverless seguro; la arquitectura por capas se valida automáticamente en cada commit; los scripts en TypeScript (`tsx`) funcionan igual en Windows y Linux.
- **Compromisos:** cuando `eslint-config-next` adopte TypeScript 7 y ESLint 10 oficialmente, se evaluará la actualización controlada vía Dependabot hacia `dev/Juanjo`.
