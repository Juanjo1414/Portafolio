/**
 * Pruebas del recorte de historial que el cliente envía al asistente.
 */

import { describe, expect, it } from 'vitest';
import { toRequestHistory } from './history';
import type { ChatMessage } from './types';
import { ChatRequestSchema, MAX_ASSISTANT_MESSAGE_LENGTH, MAX_CHAT_HISTORY } from './validation';

const user = (content: string): ChatMessage => ({ role: 'user', content });
const assistant = (content: string): ChatMessage => ({ role: 'assistant', content });

describe('toRequestHistory', () => {
  it('permite seguir conversando después de una respuesta larga del asistente', () => {
    const history = toRequestHistory([user('hola'), assistant('a'.repeat(2000)), user('¿y más?')]);

    expect(ChatRequestSchema.safeParse({ messages: history }).success).toBe(true);
  });

  it('recorta una respuesta que supera el máximo del asistente', () => {
    const history = toRequestHistory([
      assistant('a'.repeat(MAX_ASSISTANT_MESSAGE_LENGTH + 50)),
      user('sigue'),
    ]);

    expect(ChatRequestSchema.safeParse({ messages: history }).success).toBe(true);
  });

  it('omite las respuestas vacías, como las que solo abren una sección', () => {
    const history = toRequestHistory([user('abre proyectos'), assistant('  '), user('gracias')]);

    expect(history).toEqual([user('abre proyectos'), user('gracias')]);
  });

  it('conserva los últimos mensajes y empieza siempre por la persona usuaria', () => {
    const long = Array.from({ length: MAX_CHAT_HISTORY + 3 }, (_, i) =>
      i % 2 === 0 ? user(`pregunta ${i}`) : assistant(`respuesta ${i}`),
    );

    const history = toRequestHistory(long);

    expect(history.length).toBeLessThanOrEqual(MAX_CHAT_HISTORY);
    expect(history[0]?.role).toBe('user');
    expect(history.at(-1)).toEqual(long.at(-1));
  });
});
