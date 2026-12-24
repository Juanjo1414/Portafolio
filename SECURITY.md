# Seguridad

## Cómo reportar una vulnerabilidad

No abras un issue público. Usa el [reporte privado de GitHub](https://github.com/Juanjo1414/Portafolio/security/advisories/new) y cuenta:

- qué encontraste y en qué parte del sitio o del código;
- los pasos para reproducirlo;
- qué podría hacer alguien con ese fallo.

Respondo lo antes posible y te aviso cuando esté corregido.

## Qué entra en el alcance

- El código de este repositorio y el sitio publicado.
- Los endpoints `/api/chat` y `/api/contact`.
- Los workflows de GitHub Actions.

## Qué no hacer

- Pruebas de carga o de denegación de servicio.
- Enviar mensajes masivos por el formulario o agotar el límite diario del asistente.
- Probar contra servicios de terceros (Cloudflare, Anthropic, Resend).

## Medidas del proyecto

- Cabeceras de seguridad y CSP en todas las páginas ([`next.config.ts`](next.config.ts)).
- Validación con Zod, límite de tamaño y rechazo de peticiones de otros sitios en la API.
- Límites de uso por IP y por día con un contador global en Durable Objects.
- Los secretos viven solo en Cloudflare y en GitHub Actions; `gitleaks` revisa todo el historial en cada cambio.
- Dependencias fijadas en el lockfile, auditadas en CI y actualizadas con Dependabot.
