# Feature `desktop` — Escritorio de JuanjoOS

Provee el lienzo principal del sistema operativo:

- `DesktopBackground.tsx` — Retícula arquitectónica y grafo de nodos en `<canvas>` con pausa automática al cambiar de pestaña y soporte de `prefers-reduced-motion`.
- `DesktopIcon.tsx` — Acceso directo de un solo clic con etiqueta visible permanente.
- `Desktop.tsx` — Integra los íconos desde `APPS_REGISTRY`, la guía central cuando no hay ventanas abiertas y la sincronización de dimensiones del viewport con `useWindowStore`.

## Por dónde empezar

Revisa `Desktop.tsx` y el registro de apps en `src/config/apps.ts`.
