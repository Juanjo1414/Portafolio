# `src/features/` — Módulos de interfaz por funcionalidad

Cada subcarpeta representa una funcionalidad o una app independiente del sistema operativo.

**Regla de aislamiento:** una feature nunca importa archivos internos de otra; únicamente puede importar desde su archivo público `index.ts`. Si dos features necesitan compartir código, ese código debe subir a `src/shared/` o a `src/core/`.

## Estructura prevista

- Shell del SO: `boot/`, `login/`, `desktop/`, `taskbar/`, `start-menu/`, `window/`, `mobile-shell/`, `notifications/`, `onboarding/`, `recruiter-mode/`.
- Aplicaciones en `apps/`: `about/`, `resume/`, `projects/`, `contact/`, `assistant/`, `help/`, `terminal/`, `settings/`, `achievements/`.

## Por dónde empezar

Cada subcarpeta incluye su propio `README.md` y expone su API pública en `index.ts`.
