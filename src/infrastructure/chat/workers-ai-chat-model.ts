/**
 * Adaptador de streaming para Cloudflare Workers AI (`WorkersAiChatModel`).
 *
 * Usa el binding `AI` del Worker, así que no necesita ninguna clave. El plan
 * gratuito incluye un cupo diario; al agotarse, Cloudflare rechaza la petición
 * en lugar de cobrar (ver `docs/adr/0006-workers-ai.md`).
 */

import {
  ChatQuotaExceededError,
  type ChatModel,
  type ChatModelStreamInput,
} from '@/core/chat/chat-model';
import { readJsonEvents } from './server-sent-events';

const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';

/** Código de Cloudflare para «se agotó el cupo gratuito del día». */
const DAILY_ALLOCATION_ERROR = /\b3036\b|daily free allocation/i;

/** Parte del binding `AI` que usa el adaptador. */
export interface WorkersAiBinding {
  /**
   * Ejecuta un modelo.
   *
   * @param model    Identificador del modelo en Workers AI.
   * @param input    Parámetros del modelo.
   * @param options  Señal para cancelar la petición.
   * @returns Flujo de bytes si se pidió `stream: true`.
   */
  run(
    model: string,
    input: Record<string, unknown>,
    options?: { signal?: AbortSignal },
  ): Promise<unknown>;
}

/** Parte de los eventos de Workers AI que usa el adaptador. */
interface WorkersAiStreamEvent {
  choices?: { delta?: { content?: string | null } }[];
  error?: unknown;
}

/** Opciones de configuración de `WorkersAiChatModel`. */
export interface WorkersAiChatModelOptions {
  /** Binding `AI` declarado en `wrangler.jsonc`. */
  ai: WorkersAiBinding;
  /** Identificador del modelo (ej. `@cf/google/gemma-4-26b-a4b-it`). */
  model?: string;
}

/**
 * Implementación concreta de `ChatModel` respaldada por Cloudflare Workers AI.
 */
export class WorkersAiChatModel implements ChatModel {
  private readonly ai: WorkersAiBinding;
  private readonly model: string;

  /**
   * Crea el adaptador con el binding y el modelo elegido.
   *
   * @param options  Binding de Cloudflare y nombre de modelo opcional.
   */
  public constructor(options: WorkersAiChatModelOptions) {
    this.ai = options.ai;
    this.model = options.model || DEFAULT_MODEL;
  }

  /**
   * Envía la conversación a Workers AI y reemite cada fragmento de texto.
   *
   * @param input  Prompt de sistema, historial validado y tope de tokens.
   * @returns Flujo asíncrono de fragmentos de texto generados.
   */
  public async *stream(input: ChatModelStreamInput): AsyncGenerator<string> {
    const body = await this.requestStream(input);
    for await (const event of readJsonEvents<WorkersAiStreamEvent>(body)) {
      if (event.error) throw new Error('Workers AI stream failed');
      const text = event.choices?.[0]?.delta?.content;
      if (text) yield text;
    }
  }

  private async requestStream(input: ChatModelStreamInput): Promise<ReadableStream<Uint8Array>> {
    let result: unknown;
    try {
      result = await this.ai.run(
        this.model,
        {
          messages: [{ role: 'system', content: input.system }, ...input.messages],
          max_completion_tokens: input.maxTokens,
          stream: true,
          // Sin esto el modelo razona antes de contestar y gasta ahí el tope de tokens.
          chat_template_kwargs: { enable_thinking: false },
        },
        { signal: input.signal },
      );
    } catch (cause) {
      if (cause instanceof Error && DAILY_ALLOCATION_ERROR.test(cause.message)) {
        throw new ChatQuotaExceededError({ cause });
      }
      throw cause;
    }
    if (!(result instanceof ReadableStream)) {
      throw new Error('Workers AI did not return a stream');
    }
    return result as ReadableStream<Uint8Array>;
  }
}
