# Feature: `recruiter`

Modo reclutador integrado dentro de JuanjoOS.

## Qué contiene

- `RecruiterView.tsx`: envuelve `CvDocument` (reutilizado desde `src/features/cv-document/`) con una barra superior para descargar el PDF, imprimir, abrir `/cv`, alternar tema y regresar al escritorio interactivo.
- `RecruiterView.test.tsx`: prueba unitaria de renderizado, enlace a `/cv` y callback de retorno.
