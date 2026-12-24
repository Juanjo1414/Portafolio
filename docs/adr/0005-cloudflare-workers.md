# ADR 0005 — Despliegue en Cloudflare Workers con OpenNext

- **Estado:** Aceptada
- **Fecha:** 2026-12-24
- **Autor:** Juan José Jaramillo Mora

## Contexto

El plan original publicaba en Vercel y contaba las peticiones del asistente en Upstash Redis: dos proveedores más, cada uno con su cuenta y sus credenciales. El sitio se publicará en Cloudflare.

## Decisión

- La app de Next.js se empaqueta con `@opennextjs/cloudflare` y corre como un Worker.
- Los límites de uso se cuentan en un **Durable Object**. Hay una sola instancia por clave en todo el mundo, así que el conteo es exacto aunque lleguen peticiones a la vez por varios centros de datos.
- La regla de conteo es una función pura en `src/core/rate-limit/`. El Durable Object y la versión en memoria la comparten.
- Si el contador falla, la petición se rechaza: es preferible un asistente en pausa a un gasto sin control.
- El contenido de `content/` se incluye en el build, porque un Worker no tiene disco.

## Alternativas consideradas

- **vinext:** es la opción que Cloudflare recomienda para proyectos nuevos, pero sigue en beta y cargaba las fuentes de Google desde un CDN que la CSP bloquea.
- **KV para los límites:** tarda en propagarse entre regiones y permitiría superar el tope.

## Consecuencias

- Un solo proveedor y ninguna credencial de base de datos.
- Cloudflare no redimensiona imágenes en este plan: se guardan en WebP y al tamaño en que se muestran.
- El tamaño del Worker debe quedar por debajo del límite del plan gratuito (3 MiB comprimido). El CI lo empaqueta en cada cambio.
