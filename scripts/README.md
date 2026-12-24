# `scripts/` — Scripts de mantenimiento y verificación

Contiene utilidades portables escritas en TypeScript (ejecutadas con `tsx`) para que funcionen igual en Windows (PowerShell) y en Linux (CI).

- `check-docs.ts` (`pnpm docs:check`) — Verifica que cada archivo de código tenga su comentario de cabecera y que cada carpeta principal y feature tenga su `README.md`.
- `generate-schemas.ts` (`pnpm content:schemas`) — Convierte los esquemas Zod de `src/core/content/schemas.ts` en archivos JSON Schema dentro de `content/schemas/` para autocompletado en VS Code.
- `validate-content.ts` (`pnpm content:validate`) — Valida todos los archivos de `content/*.json`, comprueba que existan los activos referenciados en `public/` y avisa de los `TODO(juan)` y de los textos sin traducir al inglés. Con `--strict`, como en el CI, esos avisos son errores.
- `generate-cv-pdf.ts` (`pnpm cv:pdf`) — Genera los archivos PDF del CV en `public/cv/` a partir del contenido validado (o respeta el modo manual si se configura en `profile.json`).
- `cv-pdf/` — PDF de la hoja de vida en formato ATS: contenido (`resume-lines.ts`), reparto en renglones (`wrap-text.ts`), medidas de la letra (`font-metrics.ts`) y escritura del archivo (`pdf-writer.ts`).
- `prebuild.ts` — Orquesta `validate-content.ts` y `generate-cv-pdf.ts` antes de `next build` de forma portable entre Windows y Linux.

## Por dónde empezar

Ejecuta `pnpm content:schemas`, `pnpm content:validate` o `pnpm docs:check`.
