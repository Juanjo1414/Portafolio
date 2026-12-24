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
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;

          try {
            const event = JSON.parse(payload) as {
              type?: string;
              delta?: { type?: string; text?: string };
            };
            if (
              event.type === 'content_block_delta' &&
              event.delta?.type === 'text_delta' &&
              typeof event.delta.text === 'string'
            ) {
              yield event.delta.text;
            }
          } catch {
            // Ignoramos líneas parciales que no correspondan a JSON completo.
          }
        }
      }
    })();
  }
}
