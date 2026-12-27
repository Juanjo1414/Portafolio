# `src/` — Código fuente de JuanjoOS

Aquí vive toda la aplicación, organizada en capas estrictas que ESLint (`eslint-plugin-boundaries`) hace cumplir automáticamente:

- `app/` — Rutas de Next.js (App Router) y _composition root_ donde se conectan las implementaciones reales.
- `config/` — Configuración centralizada del sitio (`site.ts`) y registro de apps (`apps.ts`).
- `core/` — Lógica de dominio pura en TypeScript (sin React, sin Next.js, sin acceso a red).
- `infrastructure/` — Implementaciones concretas de las interfaces definidas en `core/` (JSON, almacenamiento del navegador, Workers AI, Durable Objects).
- `stores/` — Adaptadores delgados de Zustand que conectan `core/` con la interfaz.
- `features/` — Módulos de interfaz aislados por funcionalidad (escritorio, barra de tareas, ventanas, shell móvil, apps).
- `shared/` — Componentes UI base, hooks reutilizables, utilidades e internacionalización (`i18n`).
- `test/` — Utilidades, _factories_ y configuración compartida para las pruebas.

## Por dónde empezar

Si quieres ver cómo arranca la aplicación, empieza por `src/config/site.ts` y `src/app/layout.tsx`.
