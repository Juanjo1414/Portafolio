# Guía de recorrido del código

Este documento explica **por dónde empezar a leer** el repositorio según lo que quieras entender. Se actualiza a medida que se completan las fases del plan.

## 1. Configuración global y arranque de Next.js

1. [`src/config/site.ts`](../src/config/site.ts) — Identidad centralizada del sistema operativo (`JuanjoOS`, versión, URL e idioma por defecto).
2. [`next.config.ts`](../next.config.ts) — Cabeceras de seguridad HTTP (CSP, anti-clickjacking, HSTS, permisos).
3. [`src/app/layout.tsx`](../src/app/layout.tsx) — Fuentes tipográficas (`Plus Jakarta Sans` y `JetBrains Mono`), metadatos base y viewport móvil.
4. [`src/app/globals.css`](../src/app/globals.css) — Tokens CSS base de superficies, texto y acentos.
5. [`src/app/page.tsx`](../src/app/page.tsx) — Punto de entrada de la ruta principal `/`.

## 2. Calidad, fronteras arquitectónicas y verificación

1. [`eslint.config.mjs`](../eslint.config.mjs) — Reglas `boundaries/dependencies`, pureza de `src/core` y JSDoc obligatorio en símbolos exportados.
2. [`scripts/check-docs.ts`](../scripts/check-docs.ts) — Verificador automático de cabeceras de archivo y `README.md` por carpeta.
3. [`vitest.config.ts`](../vitest.config.ts) y [`playwright.config.ts`](../playwright.config.ts) — Pruebas unitarias (umbral 80 %) y E2E en escritorio/móvil con axe-core.

## 3. Flujo de contenido como datos (Fase 1)

1. [`content/*.json`](../content/README.md) — Fuente única de verdad (perfil, proyectos, experiencia, educación, habilidades, certificaciones y guía del sitio).
2. [`src/core/content/schemas.ts`](../src/core/content/schemas.ts) y [`src/core/content/types.ts`](../src/core/content/types.ts) — Esquemas Zod y tipos TypeScript inferidos automáticamente.
3. [`src/core/content/content-repository.ts`](../src/core/content/content-repository.ts) y [`src/core/content/selectors.ts`](../src/core/content/selectors.ts) — Contrato `ContentRepository` y funciones puras de ordenamiento, filtrado e idioma.
4. [`src/infrastructure/content/json-content-repository.ts`](../src/infrastructure/content/json-content-repository.ts) — Lectura desde disco con validación Zod y caché en memoria.
5. [`scripts/generate-schemas.ts`](../scripts/generate-schemas.ts) y [`scripts/validate-content.ts`](../scripts/validate-content.ts) — Generación de JSON Schema para VS Code y validación completa de datos + activos en `public/`.
6. [`src/test/factories.ts`](../src/test/factories.ts) — Datos sintéticos y repositorio falso para que ninguna prueba dependa del CV real.

## 4. Próximos recorridos (se completarán en fases siguientes)

- **Ciclo de vida de una ventana** (Fase 2): clic en ícono → `window-store.ts` → `window-manager.ts` → `WindowLayer` y `WindowFrame`.
- **Flujo del asistente IA** (Fase 6): mensaje → `/api/chat` → validación Zod → `ChatService` → `RateLimiter` + `KnowledgeBase` + `ChatModel` → streaming.
