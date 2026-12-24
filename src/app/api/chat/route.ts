/**
 * Route Handler `POST /api/chat` con respuestas en streaming.
 *
 * Actúa como *composition root* en el servidor: carga el contenido oficial,
 * construye el `ChatService` y traduce los errores controlados a códigos HTTP
 * claros. Nunca expone claves ni trazas internas.
 */

import { ChatServiceError } from '@/core/chat/chat-service';
import { createChatService } from '@/infrastructure/chat/factory';
import { contentRepository } from '@/infrastructure/content/json-content-repository';
import { getClientIp, readJsonBody, RequestGuardError } from '@/infrastructure/http/request-guards';

/** Tiempo máximo para generar una respuesta completa. */
const RESPONSE_TIMEOUT_MS = 30_000;

const INTERRUPTED_MESSAGE =
  '\n\nNo pude completar la respuesta en este momento. Puedes intentar de nuevo o escribirle a Juan.';

const UNAVAILABLE_MESSAGE =
  'El asistente no está disponible ahora mismo. Puedes consultar la Hoja de vida o la sección de Contacto.';

/**
 * Convierte los fragmentos del modelo en el cuerpo de la respuesta HTTP.
 *
 * @param chunks    Fragmentos de texto del modelo.
 * @param onCancel  Se llama si la persona cierra la conexión antes de terminar.
 * @returns Flujo de bytes listo para `Response`.
 */
function toByteStream(
  chunks: AsyncIterable<string>,
  onCancel: () => void,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of chunks) {
          if (cancelled) return;
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (error) {
        if (cancelled) return;
        console.error('La respuesta del asistente se interrumpió', error);
        controller.enqueue(encoder.encode(INTERRUPTED_MESSAGE));
      }
      if (!cancelled) controller.close();
    },
    cancel() {
      cancelled = true;
      onCancel();
    },
  });
}

/**
 * Traduce un error a una respuesta JSON con un mensaje seguro.
 *
 * @param error  Error capturado al atender la petición.
 * @returns Respuesta `400`, `403`, `413`, `429` o `500`.
 */
function toErrorResponse(error: unknown): Response {
  if (error instanceof RequestGuardError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ChatServiceError && error.code === 'VALIDATION_ERROR') {
    return Response.json({ error: error.message }, { status: 400 });
  }
  if (
    error instanceof ChatServiceError &&
    (error.code === 'RATE_LIMITED' || error.code === 'DAILY_LIMIT_REACHED')
  ) {
    const headers = error.retryAfterSeconds
      ? { 'retry-after': String(error.retryAfterSeconds) }
      : undefined;
    return Response.json({ error: error.message }, { status: 429, headers });
  }

  console.error('El asistente no pudo responder', error);
  return Response.json({ error: UNAVAILABLE_MESSAGE }, { status: 500 });
}

/**
 * Maneja una consulta al asistente IA devolviendo texto plano en streaming.
 *
 * @param request  Petición POST con `{ messages: ChatMessage[] }`.
 * @returns Respuesta en streaming (`200`) o JSON de error.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const body = await readJsonBody(request);
    const service = createChatService(contentRepository.getAll());
    const disconnected = new AbortController();
    const signal = AbortSignal.any([disconnected.signal, AbortSignal.timeout(RESPONSE_TIMEOUT_MS)]);
    const chunks = await service.handleMessage(body, getClientIp(request), undefined, signal);

    return new Response(
      toByteStream(chunks, () => disconnected.abort()),
      {
        status: 200,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
        },
      },
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}
