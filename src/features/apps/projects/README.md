# App `projects` — Proyectos

Muestra la galería filtrable y el detalle de cada proyecto definido en `content/projects.json`, soportando apertura directa mediante `props.projectSlug`.

- `index.tsx` — Estado de búsqueda, filtro por tecnología, separación de destacados/resto y navegación entre lista y detalle.
- `ProjectCard.tsx` — Tarjeta resumida de proyecto con portada y tecnologías principales.
- `ProjectDetail.tsx` — Ficha técnica completa con rol, fechas, aspectos clave y enlaces externos seguros.

## Por dónde empezar

Revisa `index.tsx`, punto de entrada cargado dinámicamente desde `src/config/apps.ts`.
