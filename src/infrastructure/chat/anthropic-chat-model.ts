/**
 * Adaptador de streaming para la API de Anthropic Messages (`AnthropicChatModel`).
 *
 * Usa `fetch` nativo para no añadir dependencias pesadas al bundle del servidor.
 * Lee la clave únicamente en el servidor (`apiKey` inyectado desde `env`) y
 * nunca la expone en logs ni en respuestas.
 */

import type { ChatModel, ChatModelStreamInput } from '@/core/chat/chat-model';

const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';
const DEFAULT_MODEL = 'claude-haiku-5-5';

/** Parte de los eventos SSE de Anthropic que usa el adaptador. */
interface AnthropicStreamEvent {
  type?: string;
  delta?: { type?: string; text?: string };
  error?: { type?: string };
}

/**
 * Interpreta una línea `data:` del flujo.
 *
 * @param line  Línea del flujo, con o sin espacios alrededor.
 * @returns El evento, o `null` si la línea no trae un JSON válido.
 */
function parseEvent(line: string): AnthropicStreamEvent | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith('data:')) return null;
  try {
    return JSON.parse(trimmed.slice(5)) as AnthropicStreamEvent;
  } catch {
    return null;
  }
}

/**
 * Extrae el texto que aporta una línea del flujo.
 *
 * Anthropic puede fallar cuando ya respondió 200 (por ejemplo, por sobrecarga) y
 * lo avisa con un evento `error`. Se lanza para que la ruta le diga a la persona
 * que la respuesta quedó incompleta.
 *
 * @param line  Línea del flujo SSE.
 * @returns El fragmento de texto, o `null` si la línea no trae texto.
 */
function readTextDelta(line: string): string | null {
  const event = parseEvent(line);
  if (event?.type === 'error') {
    throw new Error(`Anthropic stream failed: ${event.error?.type ?? 'unknown_error'}`);
  }
  if (event?.type !== 'content_block_delta' || event.delta?.type !== 'text_delta') return null;
  return event.delta.text ?? null;
}

/** Opciones de configuración de `AnthropicChatModel`. */
export interface AnthropicChatModelOptions {
  /** Clave privada `ANTHROPIC_API_KEY` leída solo en el servidor. */
  apiKey: string;
  /** Identificador del modelo (ej. `claude-haiku-5-5`). */
  model?: string;
}

/**
 * Implementación concreta de `ChatModel` respaldada por Anthropic Messages SSE.
 */
export class AnthropicChatModel implements ChatModel {
  private readonly apiKey: string;
  private readonly model: string;

  /**
   * Crea el adaptador con la clave privada y el modelo elegido.
   *
   * @param options  Credencial de servidor y nombre de modelo opcional.
   */
  public constructor(options: AnthropicChatModelOptions) {
    this.apiKey = options.apiKey;
    this.model = options.model || DEFAULT_MODEL;
  }

  /**
   * Envía la conversación a Anthropic con `stream: true` y reemite cada delta de texto.
   *
   * @param input  Prompt de sistema, historial validado y tope de tokens.
   * @returns Flujo asíncrono de fragmentos de texto generados.
   */
  public stream(input: ChatModelStreamInput): AsyncIterable<string> {
    const apiKey = this.apiKey;
    const model = this.model;

    return (async function* () {
      const response = await fetch(ANTHROPIC_MESSAGES_URL, {
        method: 'POST',
        signal: input.signal,
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': ANTHROPIC_VERSION,
        },
        body: JSON.stringify({
          model,
          max_tokens: input.maxTokens,
          stream: true,
          // Sin esto el modelo razona antes de contestar y gasta ahí el tope de tokens.
          thinking: { type: 'disabled' },
          system: input.system,
          messages: input.messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Anthropic API responded with status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const text = readTextDelta(rawLine);
          if (text) yield text;
        }
      }
    })();
  }
}
