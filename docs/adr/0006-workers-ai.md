# ADR 0006 — Workers AI como modelo del asistente

- **Estado:** Aceptada
- **Fecha:** 2026-12-27
- **Autor:** Juan José Jaramillo Mora

## Contexto

El asistente publicado respondía con textos de demostración porque no había una clave de Anthropic. El portafolio necesita una IA real sin costo fijo ni riesgo de una factura inesperada.

Opciones evaluadas:

| Opción                    | A favor                                            | En contra                                     |
| ------------------------- | -------------------------------------------------- | --------------------------------------------- |
| **Cloudflare Workers AI** | Sin clave, misma cuenta del sitio y cupo gratuito. | El cupo se comparte con el resto de la cuenta |
| Anthropic                 | Mejor calidad y sin cambios de código.             | Exige cargar saldo y cuidar una clave.        |
| Hugging Face              | Muchos modelos.                                    | Las cuentas gratuitas deben comprar créditos. |

## Decisión

1. **`WorkersAiChatModel`** implementa `ChatModel` con el binding `AI` del Worker. No hay clave que guardar ni que se pueda filtrar.
2. **Modelo `@cf/google/gemma-4-26b-a4b-it`**, configurable con `WORKERS_AI_MODEL` en `wrangler.jsonc`. Se comparó con `@cf/zai-org/glm-4.7-flash` usando las preguntas de `evals/` y otras de manipulación: GLM llegó a responder en primera persona, como si fuera Juan.
3. **Sin razonamiento** (`enable_thinking: false`): con él, el modelo gastaba los 400 tokens de la respuesta antes de escribir texto útil.
4. **Orden de elección** en `createChatModel`: `CHAT_PROVIDER=fake`, `ANTHROPIC_API_KEY`, binding `AI` y, si no hay nada, el modelo simulado. Anthropic queda disponible con solo guardar la clave.
5. **Cupo agotado:** el error 3036 de Cloudflare se convierte en `ChatQuotaExceededError` y la persona ve el aviso de límite diario, no un error genérico.

## Consecuencias

- El plan gratuito incluye 10.000 neuronas al día, que se renuevan a las 00:00 UTC. Una pregunta corta gastó unas 25 en las pruebas; una conversación larga gasta más. El tope `CHAT_DAILY_LIMIT` (200) se mantiene.
- En el plan gratuito, pasar del cupo hace fallar la petición, sin cobro. En Workers Paid, el excedente se cobra.
- El cupo es de toda la cuenta: lo comparten los demás proyectos que usen Workers AI.
- Cloudflare declara que no entrena modelos con el contenido procesado.
- `pnpm evals` y `pnpm cf:preview` usan el modelo real y, por tanto, el cupo de la cuenta. Las pruebas y el CI siguen con `FakeChatModel`.
- Para volver a Anthropic basta con guardar `ANTHROPIC_API_KEY` en el Worker.
