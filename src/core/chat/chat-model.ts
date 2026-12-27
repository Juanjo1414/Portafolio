/**
 * Contrato abstracto para proveedores de modelos de lenguaje (`ChatModel`).
 *
 * Aplica inversión de dependencias (DIP): el dominio (`ChatService`) nunca
 * depende de un proveedor ni de un SDK específico. En producción se inyecta
 * `WorkersAiChatModel` y en pruebas/CI se inyecta `FakeChatModel`.
 */

import type { ChatMessage } from './types';

/** Parámetros de entrada para solicitar una respuesta en streaming. */
export interface ChatModelStreamInput {
  /** Instrucciones del sistema con el conocimiento estructurado de Juan. */
  system: string;
  /** Historial validado de mensajes de la conversación. */
  messages: ChatMessage[];
  /** Tope estricto de tokens generados por respuesta. */
  maxTokens: number;
  /** Señal para detener la generación si se agota el tiempo o la persona se va. */
  signal?: AbortSignal;
}

/**
 * El proveedor agotó su cupo y no responderá hasta que se renueve.
 *
 * Se distingue de otros fallos porque reintentar enseguida no sirve.
 */
export class ChatQuotaExceededError extends Error {
  /**
   * Crea el error.
   *
   * @param options  Error original del proveedor, para los registros.
   */
  public constructor(options?: ErrorOptions) {
    super('El proveedor del modelo agotó su cupo.', options);
    this.name = 'ChatQuotaExceededError';
  }
}

/** Contrato que debe cumplir cualquier proveedor de chat en streaming. */
export interface ChatModel {
  /**
   * Genera fragmentos de texto de forma incremental para una conversación.
   *
   * @param input  Prompt de sistema, historial validado y límite de tokens.
   * @returns Flujo asíncrono de fragmentos de texto.
   */
  stream(input: ChatModelStreamInput): AsyncIterable<string>;
}
