# `content/` — Fuente única de verdad del CV y del portafolio

**Este es el único lugar donde viven los datos personales de Juan José** (perfil, experiencia, educación, habilidades, certificaciones, proyectos y guía del sitio). Ningún componente de `src/` debe tener texto del CV escrito a mano.

A partir de estos JSON validados con Zod se alimentan automáticamente:

- Las apps del escritorio (Sobre mí, Currículum, Proyectos, Contacto, Ayuda).
- La ruta `/cv` y el modo reclutador.
- El PDF descargable generado en build.
- La base de conocimiento del asistente IA.
- El buscador del menú de inicio y los metadatos SEO.

## Reglas importantes

- Los archivos dentro de `content/schemas/` son generados automáticamente: no los edites a mano.
- Después de cualquier cambio ejecuta `pnpm content:validate`.
