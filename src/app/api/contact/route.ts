/**
 * Route Handler opcional `POST /api/contact` para recibir mensajes.
 *
 * Incluye validación Zod, campo trampa contra bots y límite de envíos. Si el
 * correo no está configurado o falla, responde con un error claro y la app
 * Contacto ofrece enviar el mismo mensaje desde el correo de la persona.
 */

import { z } from 'zod';
import { CONTACT_MAX_LENGTH } from '@/core/contact/limits';
import { sendContactMessage } from '@/infrastructure/contact/resend-mailer';
import { getClientIp, readJsonBody, RequestGuardError } from '@/infrastructure/http/request-guards';
import { resolveRateLimiter } from '@/infrastructure/rate-limit/factory';

const ContactPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre.').max(CONTACT_MAX_LENGTH.name),
  email: z
    .string()
    .trim()
    .email('Ingresa un correo electrónico válido.')
    .max(CONTACT_MAX_LENGTH.email),
  message: z
    .string()
    .trim()
    .min(10, 'Escribe un mensaje de al menos 10 caracteres.')
    .max(CONTACT_MAX_LENGTH.message),
  website: z.string().optional(), // campo trampa: las personas no lo ven y llega vacío
});

const CONTACT_QUOTA = { maxRequests: 5, windowMs: 10 * 60 * 1000 };

/** Espera sugerida si el limitador no indica cuánto falta. */
const DEFAULT_RETRY_SECONDS = 60;

function errorResponse(status: number, error: string, headers?: HeadersInit): Response {
  return Response.json({ error }, { status, headers });
}

/**
 * Procesa el envío opcional de un mensaje de contacto desde la app Contacto.
 *
 * @param request  Petición POST con `{ name, email, message, website? }`.
 * @returns Respuesta JSON (`200`, `400`, `403`, `413`, `429`, `502` o `503`).
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    if (error instanceof RequestGuardError) return errorResponse(error.status, error.message);
    return errorResponse(400, 'No se pudo leer el mensaje.');
  }

  const parsed = ContactPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      400,
      parsed.error.issues[0]?.message ?? 'Revisa los datos del formulario.',
    );
  }

  // Si el campo trampa trae contenido, simulamos éxito para no darle pistas al bot.
  if (parsed.data.website?.trim()) return Response.json({ ok: true });

  const limiter = resolveRateLimiter('contact', CONTACT_QUOTA);
  const check = await limiter.limit(`contact:${getClientIp(request)}`);
  if (!check.allowed) {
    return errorResponse(
      429,
      'Has enviado varios mensajes seguidos. Intenta nuevamente en unos minutos.',
      { 'retry-after': String(check.retryAfterSeconds ?? DEFAULT_RETRY_SECONDS) },
    );
  }

  switch (await sendContactMessage(parsed.data)) {
    case 'sent':
      return Response.json({ ok: true });
    case 'not-configured':
      return errorResponse(503, 'El envío directo no está disponible por ahora.');
    case 'failed':
      return errorResponse(502, 'No se pudo enviar el mensaje ahora.');
  }
}
