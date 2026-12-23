# `src/infrastructure/` — Implementaciones concretas de infraestructura

Implementa las interfaces definidas en `src/core/` conectándolas con el mundo exterior (sistema de archivos/JSON, `localStorage`, SDK de Anthropic, Upstash Redis o _fakes_ deterministas para pruebas).

Solo el _composition root_ (`src/app/`) elige qué implementación concreta se inyecta en cada entorno.

## Módulos planificados

- `content/` — `JsonContentRepository` que lee y valida los archivos de `content/`.
- `storage/` — `BrowserStorage` (`localStorage`) y `MemoryStorage` (pruebas y SSR).
- `chat/` — `AnthropicChatModel` y `FakeChatModel`.
- `rate-limit/` — `UpstashRateLimiter` y `MemoryRateLimiter`.

## Por dónde empezar

Revisa las interfaces en `src/core/` antes de leer o agregar una implementación aquí.
