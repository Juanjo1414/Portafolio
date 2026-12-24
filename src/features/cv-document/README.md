# Feature: `cv-document`

Representación compartida, escaneable e imprimible del currículum de JuanjoOS.

## Qué contiene

- `CvDocument.tsx`: componente semántico compatible con SSR que muestra perfil, resumen, experiencia, proyectos destacados, educación, habilidades, certificaciones e idiomas desde `content/`.
- `PrintCvButton.tsx`: botón cliente ligero para disparar `window.print()`.
- `CvDocument.test.tsx`: pruebas de renderizado y accesibilidad básica usando `src/test/factories.ts`.

## Quién lo usa

- Ruta SSR `/cv` (`src/app/cv/page.tsx`).
- Vista Modo reclutador dentro del sistema operativo (`src/features/recruiter/`).
