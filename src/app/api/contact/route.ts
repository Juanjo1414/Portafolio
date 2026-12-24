/**
 * Route Handler opcional `POST /api/contact` para envío de mensajes vía Resend.
 *
 * Incluye validación Zod, campo honeypot anti-spam y rate limit. Si no está
 * configurada `RESEND_API_KEY` en el servidor, responde `503` con un mensaje
 * amable para que la persona use el enlace directo `mailto:`.
 */

import { z } from 'zod';
import { resolveRateLimiter } from '@/infrastructure/chat/factory';
import { MemoryRateLimiter } from '@/infrastructure/rate-limit/memory-rate-limiter';

const ContactPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre.').max(100),
  email: z.string().trim().email('Ingresa un correo electrónico válido.').max(160),
  message: z.string().trim().min(10, 'Escribe un mensaje de al menos 10 caracteres.').max(2000),
  website: z.string().optional(), // honeypot: debe llegar vacío en personas reales
});

const contactMemoryLimiter = new MemoryRateLimiter({ maxRequests: 5, windowMs: 600_000 });

/**
 * Procesa el envío opcional de un mensaje de contacto desde la app Contacto.
 *
 * @param request  Petición POST con `{ name, email, message, website? }`.
 * @returns Respuesta JSON (`200`, `400`, `429` o `503`).
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Formato JSON inválido.' }, { status: 400 });
  }

  const parsed = ContactPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? 'Revisa los datos del formulario.' },
      { status: 400 },
    );
  }

  // Si el honeypot oculto trae contenido, simulamos éxito silenciosamente para frenar bots.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return Response.json({ ok: true }, { status: 200 });
  }

  const clientIp =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'local';
  const limiter = resolveRateLimiter(5, 600, contactMemoryLimiter);
  const check = await limiter.limit(`contact:${clientIp}`);
  if (!check.allowed) {
    return Response.json(
      { error: 'Has enviado varios mensajes seguidos. Intenta nuevamente en unos minutos.' },
      { status: 429 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !toEmail) {
    return Response.json(
      {
        error:
          'El envío directo no está configurado en este entorno. Usa el enlace de correo directo.',
      },
      { status: 503 },
    );
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: 'JuanjoOS <onboarding@resend.dev>',
      to: [toEmail],
      reply_to: parsed.data.email,
      subject: `Nuevo mensaje en JuanjoOS de ${parsed.data.name}`,
      text: `${parsed.data.message}\n\nResponder a: ${parsed.data.email}`,
    }),
  });

  if (!response.ok) {
    return Response.json(
      { error: 'No se pudo enviar el correo ahora. Usa el enlace directo mailto:.' },
      { status: 502 },
    );
  }

  return Response.json({ ok: true }, { status: 200 });
}
