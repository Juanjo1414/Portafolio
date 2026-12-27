# `src/core/` — Dominio puro de JuanjoOS

Aquí vive toda la lógica de negocio de la aplicación en **TypeScript puro**, completamente desacoplada de React, Next.js, Zustand, red y navegador. ESLint (`boundaries/dependencies` y `no-restricted-imports`) bloquea cualquier importación hacia capas externas o librerías de interfaz.

## Módulos planificados

- `content/` — Esquemas Zod, tipos inferidos, contrato `ContentRepository` y selectores puros.
- `window-manager/` — Reglas puras para abrir, mover, apilar, minimizar, maximizar y acotar ventanas.
- `chat/` — Contratos `ChatModel` y `RateLimiter`, validación, base de conocimiento, _system prompt_ y `ChatService`.
- `contact/` — Límites de texto que comparten el formulario de contacto y su API.
- `storage/` — Contrato `KeyValueStorage` para desacoplar la persistencia.
- `search/`, `terminal/`, `achievements/` — Buscador, parser de comandos y motor de logros.

## Por dónde empezar

Cada módulo se desarrolla con pruebas unitarias junto al archivo (`*.test.ts`), preferiblemente con TDD.
