/**
 * Store de ciclo de vida de la sesión y guía inicial (`session-store.ts`).
 *
 * Controla la fase activa del SO (`boot` → `login` → `desktop`), el menú de
 * inicio, la tarjeta de Bienvenida (recordada en `KeyValueStorage` para no
 * repetirse tras la primera visita), el recorrido guiado de 4 pasos y la pista
 * suave por inactividad (una vez por sesión).
 */

import { create } from 'zustand';
import type { KeyValueStorage } from '@/core/storage/key-value-storage';

/** Fase actual de acceso a JuanjoOS. */
export type SessionPhase = 'boot' | 'login' | 'desktop';

/** Clave persistida para recordar que el visitante ya vio la Bienvenida. */
export const WELCOME_SEEN_KEY = 'welcome-seen';

/** Número total de pasos del recorrido guiado interactivo. */
export const TOUR_TOTAL_STEPS = 4;

/**
 * Contrato del estado de sesión, menú de inicio y onboarding.
 */
export interface SessionStoreState {
  /** Pantalla activa (`boot`, `login` o `desktop`). */
  phase: SessionPhase;
  /** Indica si el menú de inicio está desplegado. */
  startMenuOpen: boolean;
  /** Indica si la vista rápida de Modo reclutador (`/cv` integrado) está activa. */
  recruiterMode: boolean;
  /** Indica si el visitante ya vio o cerró la tarjeta de Bienvenida. */
  welcomeSeen: boolean;
  /** Indica si el recorrido guiado está activo. */
  tourActive: boolean;
  /** Índice basado en 0 del paso actual del recorrido (`0` a `TOUR_TOTAL_STEPS - 1`). */
  tourStep: number;
  /** Indica si la pista suave por inactividad ya se mostró o descartó en esta sesión. */
  inactivityHintShown: boolean;
  /** Hidrata `welcomeSeen` desde `KeyValueStorage` y define la fase inicial (`?skip=1` o sesión previa). */
  hydrateSession: (
    storage: KeyValueStorage,
    options?: { skipIntro?: boolean; bootCompletedInSession?: boolean },
  ) => void;
  /** Finaliza o salta el arranque pasando a la pantalla de login. */
  finishBoot: () => void;
  /** Entra al escritorio desde el login. */
  enterDesktop: () => void;
  /** Abre o cierra el menú de inicio. */
  setStartMenuOpen: (open: boolean) => void;
  /** Alterna el estado abierto/cerrado del menú de inicio. */
  toggleStartMenu: () => void;
  /** Activa o desactiva la vista rápida de Modo reclutador. */
  setRecruiterMode: (active: boolean) => void;
  /** Marca la Bienvenida como vista y la persiste en `KeyValueStorage`. */
  markWelcomeSeen: () => void;
  /** Inicia o reinicia el recorrido guiado desde el paso 0. */
  startTour: () => void;
  /** Avanza al siguiente paso del recorrido o lo finaliza al llegar al último. */
  nextTourStep: () => void;
  /** Cancela o termina el recorrido guiado. */
  endTour: () => void;
  /** Marca la pista de inactividad como ya mostrada en esta sesión. */
  markInactivityHintShown: () => void;
  /** Restablece el estado de sesión en memoria (útil en pruebas). */
  resetSessionState: () => void;
}

let sessionStorageAdapter: KeyValueStorage | null = null;

/**
 * Store global de sesión, menú de inicio y onboarding de JuanjoOS.
 */
export const useSessionStore = create<SessionStoreState>((set, get) => ({
  phase: 'desktop',
  startMenuOpen: false,
  recruiterMode: false,
  welcomeSeen: false,
  tourActive: false,
  tourStep: 0,
  inactivityHintShown: false,

  hydrateSession: (storage, options) => {
    sessionStorageAdapter = storage;
    const seen = storage.getItem(WELCOME_SEEN_KEY) === 'true';

    let initialPhase: SessionPhase = 'boot';
    if (options?.skipIntro || options?.bootCompletedInSession) {
      initialPhase = 'desktop';
    }

    set({
      phase: initialPhase,
      welcomeSeen: seen,
      startMenuOpen: false,
    });
  },

  finishBoot: () => set({ phase: 'login' }),

  enterDesktop: () => set({ phase: 'desktop' }),

  setStartMenuOpen: (open) => set({ startMenuOpen: open }),

  toggleStartMenu: () => set((state) => ({ startMenuOpen: !state.startMenuOpen })),

  setRecruiterMode: (active) => set({ recruiterMode: active, startMenuOpen: false }),

  markWelcomeSeen: () => {
    set({ welcomeSeen: true });
    sessionStorageAdapter?.setItem(WELCOME_SEEN_KEY, 'true');
  },

  startTour: () => {
    set({
      phase: 'desktop',
      startMenuOpen: false,
      welcomeSeen: true,
      tourActive: true,
      tourStep: 0,
    });
    sessionStorageAdapter?.setItem(WELCOME_SEEN_KEY, 'true');
  },

  nextTourStep: () => {
    const { tourStep } = get();
    if (tourStep + 1 >= TOUR_TOTAL_STEPS) {
      set({ tourActive: false, tourStep: 0 });
      return;
    }
    set({ tourStep: tourStep + 1 });
  },

  endTour: () => set({ tourActive: false, tourStep: 0 }),

  markInactivityHintShown: () => set({ inactivityHintShown: true }),

  resetSessionState: () =>
    set({
      phase: 'desktop',
      startMenuOpen: false,
      recruiterMode: false,
      welcomeSeen: false,
      tourActive: false,
      tourStep: 0,
      inactivityHintShown: false,
    }),
}));
