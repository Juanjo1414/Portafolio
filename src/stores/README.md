# `src/stores/` — Adaptadores de estado (Zustand)

Contiene stores delgados de Zustand que adaptan la lógica pura de `src/core/` para ser consumida por componentes React. No deben contener reglas de negocio complejas: esas viven siempre en `src/core/`.

## Contenido

- `window-store.ts` — Conecta `src/core/window-manager/` con el escritorio y la barra de tareas.
- `settings-store.ts` — Tema, color de acento, fondo, animaciones e idioma (persistido vía `KeyValueStorage`).
- `session-store.ts` — Estado de arranque, login de invitado, modo reclutador y primera visita.
- `achievements-store.ts` — Progreso de logros y XP.
- `notifications-store.ts` — Avisos en pantalla.
- `useUnlockAchievement.ts` — Registra un logro y avisa si es nuevo.

## Por dónde empezar

Lee primero el módulo correspondiente en `src/core/` y luego su adaptador en esta carpeta.
