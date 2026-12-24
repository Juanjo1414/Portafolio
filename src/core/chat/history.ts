/**
 * Prepara la conversación que el cliente envía a `/api/chat`.
 *
 * El servidor valida cada mensaje, así que el historial tiene que salir ya dentro
 * de sus límites: si no, una respuesta larga del propio asistente haría que se
 * rechazara la siguiente pregunta.
 */

import type { ChatMessage } from './types';
import { MAX_ASSISTANT_MESSAGE_LENGTH, MAX_CHAT_HISTORY } from './validation';

/**
 * Convierte la conversación visible en un historial que el servidor acepta.
 *
 * @param messages  Conversación completa, con la pregunta más reciente al final.
 * @returns Los últimos mensajes no vacíos, empezando por uno de la persona.
 */
export function toRequestHistory(messages: readonly ChatMessage[]): ChatMessage[] {
  const recent = messages
    .filter((message) => message.content.trim().length > 0)
    .slice(-MAX_CHAT_HISTORY)
    .map(({ role, content }) => ({
      role,
      content: role === 'assistant' ? content.slice(0, MAX_ASSISTANT_MESSAGE_LENGTH) : content,
    }));

  const firstUserIndex = recent.findIndex((message) => message.role === 'user');
  return firstUserIndex === -1 ? [] : recent.slice(firstUserIndex);
}
