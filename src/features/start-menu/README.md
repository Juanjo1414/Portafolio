# Feature `start-menu` — Menú de inicio y buscador rápido

Panel flotante accesible desde el botón «Inicio» o el atajo `Ctrl + K` (`Cmd + K` en macOS). Incluye:

- Buscador en tiempo real respaldado por `src/core/search/search-index.ts` (apps, proyectos y habilidades).
- Tarjeta de perfil y cuadrícula de aplicaciones registradas (`APPS_REGISTRY`).
- Accesos directos a descarga del PDF del CV, Modo reclutador y perfiles externos seguros.

## Por dónde empezar

Revisa `StartMenu.tsx` y la lógica pura en `src/core/search/search-index.ts`.
