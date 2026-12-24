/**
 * Store reutilizable de notificaciones emergentes / toasts (`notifications-store.ts`).
 *
 * Permite que cualquier feature (bienvenida, logros futuros, copias o alertas)
 * publique mensajes breves y descartables sin acoplarse a la UI de toasts.
 */

import { create } from 'zustand';

/** Tono semántico de una notificación. */
export type NotificationTone = 'info' | 'success' | 'warning';

/** Estructura de una notificación activa en pantalla. */
export interface NotificationItem {
  /** Identificador único de la notificación. */
  id: string;
  /** Título breve de la notificación. */
  title: string;
  /** Mensaje complementario opcional. */
  body?: string;
  /** Tono visual. */
  tone: NotificationTone;
  /** Duración en milisegundos antes de cerrarse sola (`0` = persistente hasta cerrar). */
  durationMs: number;
}

/**
 * Contrato del store de notificaciones de JuanjoOS.
 */
export interface NotificationsStoreState {
  /** Lista de notificaciones activas (máximo 3 visibles a la vez). */
  items: NotificationItem[];
  /** Agrega una nueva notificación y devuelve su identificador. */
  notify: (input: {
    title: string;
    body?: string;
    tone?: NotificationTone;
    durationMs?: number;
  }) => string;
  /** Cierra una notificación concreta por ID. */
  dismiss: (id: string) => void;
  /** Vacía todas las notificaciones activas. */
  clearAll: () => void;
}

let notificationSeq = 1;

/**
 * Store global de notificaciones de JuanjoOS.
 */
export const useNotificationsStore = create<NotificationsStoreState>((set) => ({
  items: [],

  notify: ({ title, body, tone = 'info', durationMs = 5000 }) => {
    const id = `toast-${notificationSeq++}`;
    set((state) => ({
      items: [...state.items.slice(-2), { id, title, body, tone, durationMs }],
    }));
    return id;
  },

  dismiss: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),

  clearAll: () => set({ items: [] }),
}));
