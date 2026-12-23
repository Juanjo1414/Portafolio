# `scripts/` — Scripts de mantenimiento y verificación

Contiene utilidades portables escritas en TypeScript (ejecutadas con `tsx`) para que funcionen igual en Windows (PowerShell) y en Linux (CI).

- `check-docs.ts` (`pnpm docs:check`) — Verifica que cada archivo de código tenga su comentario de cabecera y que cada carpeta principal y feature tenga su `README.md`.

## Por dónde empezar

Ejecuta `pnpm docs:check` para validar la documentación del repositorio.
