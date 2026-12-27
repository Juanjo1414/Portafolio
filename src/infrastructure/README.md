# `src/infrastructure/` — Implementaciones concretas de infraestructura

Implementa las interfaces definidas en `src/core/` conectándolas con el mundo exterior (JSON, `localStorage`, Workers AI, Durable Objects o _fakes_ deterministas para pruebas).

Solo el _composition root_ (`src/app/`) elige qué implementación concreta se inyecta en cada entorno.

## Módulos

- `content/` — `JsonContentRepository` que valida los archivos de `content/`, incluidos en el build.
- `storage/` — `BrowserStorage` (`localStorage`) y `MemoryStorage` (pruebas y SSR).
- `chat/` — `WorkersAiChatModel` (producción), `AnthropicChatModel` (alternativa con clave) y `FakeChatModel`.
- `cloudflare/` — Acceso a los recursos conectados al Worker (`AI`, `RATE_LIMITER`).
- `rate-limit/` — `DurableObjectRateLimiter` (Cloudflare), `MemoryRateLimiter` (local y pruebas) y la fábrica que elige.
- `http/` — Protecciones comunes de la API: IP real, tamaño máximo y origen de la petición.
- `contact/` — Envío del formulario de contacto con Resend.

## Por dónde empezar

Revisa las interfaces en `src/core/` antes de leer o agregar una implementación aquí.
