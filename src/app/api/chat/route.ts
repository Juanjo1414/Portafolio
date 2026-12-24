/**
 * Route Handler `POST /api/chat` con respuestas en streaming.
 *
 * Actúa como *composition root* en el servidor: carga el contenido oficial con
 * `JsonContentRepository`, construye el `ChatService` mediante `createChatService`
 * y traduce los errores controlados de dominio a códigos HTTP claros (`400`,
 * `429`, `500`). Nunca expone claves ni trazas internas.
 */

import { ChatServiceError } from '@/core/chat/chat-service';
import { createChatService } from '@/infrastructure/chat/factory';
import { JsonContentRepository } from '@/infrastructure/content/json-content-repository';

/**
 * Extrae una IP razonable del encabezado `x-forwarded-for` para rate limiting.
 *
 * @param request  Petición HTTP entrante.
 * @returns Primera dirección IP encontrada o `'local'` si no existe cabecera.
 */
function extractClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'local';
}

/**
 * Maneja una consulta al asistente IA devolviendo texto plano en streaming.
 *
 * @param request  Petición POST con `{ messages: ChatMessage[] }`.
 * @returns Respuesta en streaming (`200`) o JSON de error (`400`, `429`, `500`).
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: 'El cuerpo de la petición debe ser JSON válido.' },
      { status: 400 },
    );
  }

  try {
    const content = new JsonContentRepository().getAll();
    const service = createChatService(content);
    const streamIterable = await service.handleMessage(body, extractClientIp(request));

    const encoder = new TextEncoder();
    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of streamIterable) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch {
          controller.enqueue(
            encoder.encode(
              '\n\nNo pude completar la respuesta en este momento. Puedes intentar de nuevo o escribirle a Juan.',
            ),
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      },
    });
  } catch (error) {
    if (error instanceof ChatServiceError) {
      if (error.code === 'VALIDATION_ERROR') {
        return Response.json({ error: error.message }, { status: 400 });
      }
      if (error.code === 'RATE_LIMITED' || error.code === 'DAILY_LIMIT_REACHED') {
        return Response.json(
          { error: error.message },
          {
            status: 429,
            headers: error.retryAfterSeconds
              ? { 'retry-after': String(error.retryAfterSeconds) }
              : undefined,
          },
        );
      }
    }

    return Response.json(
      {
        error:
          'El asistente no está disponible ahora mismo. Puedes consultar la Hoja de vida o la sección de Contacto.',
      },
      { status: 500 },
    );
  }
}
