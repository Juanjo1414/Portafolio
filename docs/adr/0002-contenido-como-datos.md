# ADR 0002 — Contenido como datos versionados con Zod (sin CMS externo)

- **Estado:** Aceptado
- **Fecha:** 2026-12-23
- **Autor:** Juan José Jaramillo Mora (con asistencia de Antigravity)

## Contexto

Un portafolio profesional necesita actualizarse con frecuencia (nuevos proyectos, semestres, certificaciones, enlaces), pero también debe alimentar múltiples salidas coherentes: las apps del sistema operativo, la vista `/cv` para reclutadores, el PDF descargable, el buscador, el SEO y la base de conocimiento del asistente IA.

Se evaluaron tres alternativas:

1. Escribir el texto directamente dentro de componentes React (TSX).
2. Integrar un CMS externo (Sanity, Contentful, Strapi).
3. Guardar todo el contenido en archivos JSON versionados en `content/`, validados con Zod y expuestos mediante una interfaz `ContentRepository`.

## Decisión

Se adopta **contenido como datos versionados en `content/*.json`** con las siguientes garantías:

- **Esquemas en `src/core/content/schemas.ts`:** todos los tipos TypeScript se infieren con `z.infer<>` en `src/core/content/types.ts` (fuente única de verdad).
- **Autocompletado sin dependencias extra:** aprovechamos `z.toJSONSchema()` nativo de Zod v4 (`scripts/generate-schemas.ts`) para generar `content/schemas/*.schema.json`.
- **Validación en todos los bordes:** `scripts/validate-content.ts` (`pnpm content:validate`) corre en `pre-commit` (vía `lint-staged`), en `prebuild` y en el CI, verificando esquemas, coherencia temporal (`endDate >= startDate`), unicidad de slugs, existencia física de activos en `public/` (protegido contra _path traversal_) y avisos de `TODO(juan)`.
- **Inversión de dependencias (DIP):** el resto del sistema depende del contrato `ContentRepository` y selectores puros (`src/core/content/selectors.ts`). En producción se inyecta `JsonContentRepository`; en pruebas se usan las factories deterministas de `src/test/factories.ts`.

## Consecuencias

- **Positivas:** cero dependencias externas en tiempo de ejecución, latencia cero, historial completo de cambios del CV en Git, imposibilidad de desplegar enlaces rotos a imágenes o fechas incoherentes, y pruebas 100 % independientes del CV real.
- **Compromisos:** editar el contenido requiere un commit (lo cual es deseable porque pasa por CI y mantiene el control de calidad). Si en el futuro hiciera falta un CMS externo, bastaría con añadir una nueva implementación de `ContentRepository` en `src/infrastructure/` sin modificar el dominio ni la UI.
