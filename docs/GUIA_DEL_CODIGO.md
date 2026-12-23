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

## 3. Próximos recorridos (se completarán en fases siguientes)

- **Flujo de contenido como datos** (Fase 1): `content/*.json` → `schemas.ts` → `JsonContentRepository` → selectores → apps y `/cv`.
- **Ciclo de vida de una ventana** (Fase 2): clic en ícono → `window-store.ts` → `window-manager.ts` → `WindowLayer` y `WindowFrame`.
- **Flujo del asistente IA** (Fase 6): mensaje → `/api/chat` → validación Zod → `ChatService` → `RateLimiter` + `KnowledgeBase` + `ChatModel` → streaming.
