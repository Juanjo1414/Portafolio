/**
 * Validación de entradas del asistente IA con Zod (`src/core/chat/validation.ts`).
 *
 * Impone límites estrictos de historial, longitud y roles para proteger tanto
 * la seguridad como el presupuesto de tokens de la API.
 */

import { z } from 'zod';

/** Máximo de mensajes permitidos en una petición de conversación. */
export const MAX_CHAT_HISTORY = 12;

/** Máximo de caracteres permitidos en un mensaje escrito por la persona. */
export const MAX_CHAT_MESSAGE_LENGTH = 800;

/**
 * Máximo para las respuestas que el cliente reenvía como historial. Es mayor
 * porque el modelo puede generar hasta unos 2000 caracteres por respuesta.
 */
export const MAX_ASSISTANT_MESSAGE_LENGTH = 4000;

/**
 * Esquema Zod para validar un mensaje individual de chat.
 */
export const ChatMessageSchema = z
  .object({
    role: z.enum(['user', 'assistant'], {
      message: 'Solo se permiten los roles user y assistant.',
    }),
    content: z.string().trim().min(1, 'El mensaje no puede estar vacío.'),
  })
  .superRefine((message, context) => {
    const limit =
      message.role === 'assistant' ? MAX_ASSISTANT_MESSAGE_LENGTH : MAX_CHAT_MESSAGE_LENGTH;
    if (message.content.length > limit) {
      context.addIssue({
        code: 'custom',
        path: ['content'],
        message: `Cada mensaje puede tener máximo ${limit} caracteres.`,
      });
    }
  });

/**
 * Esquema Zod para validar el cuerpo completo enviado a `/api/chat`.
 */
export const ChatRequestSchema = z
  .object({
    messages: z
      .array(ChatMessageSchema)
      .min(1, 'Debes enviar al menos un mensaje.')
      .max(MAX_CHAT_HISTORY, `El historial admite máximo ${MAX_CHAT_HISTORY} mensajes.`),
  })
  .refine(
    (data) => {
      const last = data.messages[data.messages.length - 1];
      return last?.role === 'user';
    },
    {
      message: 'El último mensaje debe ser enviado por la persona usuaria.',
      path: ['messages'],
    },
  );
