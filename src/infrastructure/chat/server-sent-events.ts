/**
 * Lectura de respuestas en *Server-Sent Events*, el formato con el que los
 * proveedores de IA envían el texto a medida que lo generan.
 */

/**
 * Interpreta una línea del flujo.
 *
 * @param line  Línea recibida, con o sin espacios alrededor.
 * @returns El JSON de una línea `data:`, o `null` si la línea no trae un JSON válido.
 */
function parseDataLine(line: string): unknown {
  const trimmed = line.trim();
  if (!trimmed.startsWith('data:')) return null;
  try {
    return JSON.parse(trimmed.slice(5));
  } catch {
    // Marcas de cierre como `data: [DONE]` no son JSON y no aportan texto.
    return null;
  }
}

/**
 * Recorre los eventos JSON de un flujo.
 *
 * Si quien lee se detiene antes del final, cancela la conexión para que el
 * proveedor deje de generar (y de cobrar).
 *
 * @typeParam T  Forma esperada del evento. No se valida: usa solo campos opcionales.
 * @param body  Cuerpo de la respuesta del proveedor.
 * @returns Eventos en el orden en que llegan.
 */
export async function* readJsonEvents<T extends object>(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<T> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      // La última línea puede estar incompleta, salvo que el flujo ya haya terminado.
      buffer = done ? '' : (lines.pop() ?? '');

      for (const line of lines) {
        const event = parseDataLine(line);
        if (event !== null && typeof event === 'object') yield event as T;
      }
      if (done) return;
    }
  } finally {
    // Cancelar un flujo que ya falló repite su error; el original ya se está propagando.
    await reader.cancel().catch(() => undefined);
  }
}
