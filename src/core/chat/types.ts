/**
 * Tipos de dominio puros para el asistente conversacional de JuanjoOS (`src/core/chat/`).
 *
 * No importa React, Next.js ni SDKs externos: sirve como contrato compartido entre
 * el servicio de dominio, los adaptadores de infraestructura, el Route Handler
 * `/api/chat` y la interfaz gráfica.
 */

import type { AppId } from '../window-manager/types';

/** Rol permitido en el historial enviado al modelo de lenguaje. */
export type ChatRole = 'user' | 'assistant';

/** Mensaje individual dentro de una conversación con el asistente. */
export interface ChatMessage {
  /** Quién envió el mensaje (`user` o `assistant`). */
  role: ChatRole;
  /** Contenido textual del mensaje. */
  content: string;
}

/** Cuerpo validado que recibe el servicio de chat. */
export interface ChatRequest {
  /** Historial reciente de la conversación (último elemento siempre `user`). */
  messages: ChatMessage[];
}

/** Acción opcional segura que el asistente puede solicitar al cliente. */
export interface AssistantAction {
  /** Tipo de acción permitida por la interfaz. */
  type: 'open_app';
  /** Identificador de app validado contra el registro. */
  appId: AppId;
  /** Parámetros opcionales (por ejemplo `{ projectSlug: 'ascua-pits' }`). */
  props?: Record<string, unknown>;
}
