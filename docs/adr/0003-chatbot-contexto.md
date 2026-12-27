# ADR 0003: Contexto, inversión de dependencias y seguridad del Asistente IA

- **Estado:** Aceptada
- **Fecha:** 2026-12-23
- **Actualización:** 2026-12-27, producción pasó de Anthropic a Workers AI ([ADR 0006](0006-workers-ai.md)).

## Contexto

JuanjoOS incluye un asistente conversacional que responde preguntas sobre la trayectoria, los proyectos y el uso del portafolio. Se requiere mantener bajo costo operativo, cero riesgo de filtrar claves, inmunidad frente a _prompt injection_ básico y la posibilidad de ejecutar pruebas E2E e integración en CI sin gastar créditos de API.

## Decisión

1. **Contexto generado desde `content/`:** `src/core/chat/knowledge-base.ts` transforma el `PortfolioContent` validado en Markdown estructurado con prueba de _snapshot_. Ningún dato personal se escribe a mano en el prompt.
2. **Inversión de dependencias (DIP):** `ChatService` recibe interfaces `ChatModel` y `RateLimiter`. El _composition root_ (`src/infrastructure/chat/factory.ts`) selecciona `WorkersAiChatModel` + `DurableObjectRateLimiter` en producción o `FakeChatModel` + `MemoryRateLimiter` en pruebas/CI (`CHAT_PROVIDER=fake`).
3. **Adaptadores REST sin SDKs pesados:** Workers AI se invoca con el binding `AI`; Anthropic, la alternativa con clave, con `fetch` nativo. Ambos, únicamente en el servidor.
4. **Protecciones:** validación Zod (máx. 12 mensajes, 800 caracteres, roles `user`/`assistant`), `max_tokens = 400`, rate limit por IP (15/10 min) y tope diario global (`CHAT_DAILY_LIMIT`).
5. **Markdown seguro y acciones acotadas:** la UI renderiza texto con `SafeMarkdown` (sin `dangerouslySetInnerHTML`) y solo acepta etiquetas `[[OPEN_APP:...]]` cuya `appId` exista en `ALLOWED_ASSISTANT_APP_IDS`. Desde el 2026-12-27 cada etiqueta se muestra como un botón y nada se abre solo: el modelo la emitía sin que se la pidieran y la ventana tapaba la respuesta.

## Consecuencias

- Positivas: CI 100 % gratuito y determinista, bundle ligero, fácil cambio de proveedor LLM y superficie mínima contra XSS o abuso de costos.
- A tener en cuenta: conviene ejecutar `pnpm evals`, que usa el modelo de producción, cada vez que cambien `knowledge-base.ts` o `system-prompt.ts`.
