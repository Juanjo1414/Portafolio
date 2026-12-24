# Feature `desktop` — Escritorio de JuanjoOS

Provee el lienzo principal del sistema operativo:

- `DesktopBackground.tsx` — fondo elegido: Medellín (`shared/ui/valley`), aurora o color plano.
- `DesktopHero.tsx` — titular y accesos a la hoja de vida y a los proyectos.
- `DesktopIcon.tsx` — Acceso directo de un solo clic con etiqueta visible permanente.
- `Desktop.tsx` — Integra los íconos desde `APPS_REGISTRY`, el titular cuando no hay ventanas abiertas y la sincronización de dimensiones del viewport con `useWindowStore`.

## Por dónde empezar

Revisa `Desktop.tsx` y el registro de apps en `src/config/apps.ts`.
