/**
 * Envío de mensajes de contacto por correo con la API de Resend.
 *
 * Usa `fetch` nativo y solo se ejecuta en el servidor. La ruta `/api/contact`
 * decide qué responder según el resultado.
 */

/** Mensaje validado que llega desde el formulario de Contacto. */
export interface ContactMessage {
  /** Nombre de quien escribe. */
  name: string;
  /** Correo al que Juan debe responder. */
  email: string;
  /** Texto del mensaje. */
  message: string;
}

const RESEND_URL = 'https://api.resend.com/emails';
const SEND_TIMEOUT_MS = 10_000;

/**
 * Envía el mensaje si Resend está configurado.
 *
 * @param contact  Mensaje ya validado.
 * @returns `'sent'`, `'not-configured'` si faltan las variables de entorno, o `'failed'`.
 */
export async function sendContactMessage(
  contact: ContactMessage,
): Promise<'sent' | 'not-configured' | 'failed'> {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !toEmail) return 'not-configured';

  try {
    const response = await fetch(RESEND_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: 'JuanjoOS <onboarding@resend.dev>',
        to: [toEmail],
        reply_to: contact.email,
        subject: `Nuevo mensaje en JuanjoOS de ${contact.name.replace(/\s+/g, ' ')}`,
        text: `${contact.message}\n\nResponder a: ${contact.email}`,
      }),
    });
    if (response.ok) return 'sent';
    console.error(`Resend respondió con estado ${response.status}`);
  } catch (error) {
    console.error('No se pudo conectar con Resend', error);
  }
  return 'failed';
}
