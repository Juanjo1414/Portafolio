/**
 * Comprobaciones comunes de las rutas de API antes de procesar una petición.
 *
 * Las usan `/api/chat` y `/api/contact` para identificar al cliente, limitar el
 * tamaño del cuerpo y rechazar llamadas hechas desde otros sitios web.
 */

/** Tamaño máximo del cuerpo: cabe el historial completo del chat con holgura. */
const MAX_BODY_BYTES = 64 * 1024;

/** Error controlado con el código HTTP que debe recibir el cliente. */
export class RequestGuardError extends Error {
  /**
   * Crea el error con su código HTTP.
   *
   * @param status   Código HTTP de la respuesta.
   * @param message  Mensaje visible para la persona.
   */
  public constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'RequestGuardError';
  }
}

/**
 * Obtiene la IP del cliente para contar sus peticiones.
 *
 * Solo confía en `cf-connecting-ip`, que escribe Cloudflare. `x-forwarded-for`
 * lo puede inventar cualquiera, y con eso se saltaría el límite. Una conexión
 * IPv6 recibe una red /64 completa, así que se cuenta la red y no la dirección.
 *
 * @param request  Petición HTTP entrante.
 * @returns IP o red IPv6 del cliente, o `'local'` fuera de Cloudflare.
 */
export function getClientIp(request: Request): string {
  const ip = request.headers.get('cf-connecting-ip')?.trim() || 'local';
  return ip.includes(':') ? toIpv6Network(ip) : ip;
}

/** Reduce una dirección IPv6, abreviada o completa, a su red /64. */
function toIpv6Network(ip: string): string {
  const [head = '', tail] = ip.toLowerCase().split('::');
  const toGroups = (part: string): string[] => (part ? part.split(':') : []);
  const start = toGroups(head);
  const end = toGroups(tail ?? '');
  const omitted = Array<string>(Math.max(0, 8 - start.length - end.length)).fill('0');

  const network = [...start, ...omitted, ...end]
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ''));
  return `${network.join(':')}::/64`;
}

/**
 * Lee el cuerpo JSON de una petición propia del sitio.
 *
 * @param request  Petición HTTP entrante.
 * @returns Cuerpo interpretado, todavía sin validar su forma.
 * @throws {RequestGuardError} Si viene de otro sitio, es muy grande o no es JSON.
 */
export async function readJsonBody(request: Request): Promise<unknown> {
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new RequestGuardError(403, 'Esta función solo está disponible desde el portafolio.');
  }

  const raw = await readTextWithLimit(request);
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new RequestGuardError(400, 'El cuerpo de la petición debe ser JSON válido.');
  }
}

/** Lee el cuerpo por partes y se detiene apenas supera el máximo, sin fiarse de `content-length`. */
async function readTextWithLimit(request: Request): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) return '';

  const decoder = new TextDecoder();
  let text = '';
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    received += value.byteLength;
    if (received > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new RequestGuardError(413, 'El mensaje es demasiado grande.');
    }
    text += decoder.decode(value, { stream: true });
  }
}
