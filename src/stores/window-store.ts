/**
 * Adaptador delgado de Zustand sobre el gestor de ventanas puro (`src/core/window-manager/`).
 *
 * No contiene lógica propia de apilamiento ni geometría: todas las transiciones
 * delegan directamente en las funciones puras de `window-manager.ts`. Así el
 * comportamiento es 100 % predecible y fácil de probar.
 */

import { create } from 'zustand';
import { DEFAULT_TASKBAR_HEIGHT } from '@/core/window-manager/layout';
import type {
  Position,
  Size,
  ViewportConstraints,
  WindowAppSpec,
  WindowsState,
} from '@/core/window-manager/types';
import {
  clampAllWindowsToViewport,
  closeWindow,
  createInitialWindowsState,
  focusWindow,
  minimizeWindow,
  moveWindow,
  openWindow,
  resizeWindow,
  toggleMaximize,
  toggleWindowFromTaskbar,
} from '@/core/window-manager/window-manager';

/** Tamaño por defecto usado antes de medir el viewport real en el cliente. */
const DEFAULT_VIEWPORT: Size = { width: 1440, height: 900 };

/**
 * Estado y acciones reactivas expuestas por el store de ventanas.
 */
export interface WindowStoreState extends WindowsState {
  /** Dimensiones actuales del navegador usadas para acotar ventanas. */
  viewport: Size;
  /** Cuando es `true` (tablet), toda app nueva se abre maximizada por defecto. */
  preferMaximized: boolean;
  /** Abre una app o enfoca/restaura su instancia existente si es singleton. */
  openApp: (
    app: WindowAppSpec,
    options?: { props?: Record<string, unknown>; maximized?: boolean },
  ) => void;
  /** Cierra una ventana por ID. */
  closeWindow: (windowId: string) => void;
  /** Enfoca una ventana (y la restaura si estaba minimizada). */
  focusWindow: (windowId: string) => void;
  /** Minimiza una ventana hacia la barra de tareas. */
  minimizeWindow: (windowId: string) => void;
  /** Alterna maximizar o restaurar una ventana. */
  toggleMaximize: (windowId: string) => void;
  /** Alterna minimizar/restaurar/enfocar al hacer clic en la barra de tareas. */
  toggleFromTaskbar: (windowId: string) => void;
  /** Actualiza la posición de una ventana durante o al finalizar el arrastre. */
  moveWindow: (windowId: string, position: Position) => void;
  /** Redimensiona una ventana respetando su tamaño mínimo y el viewport. */
  resizeWindow: (windowId: string, size: Size, position?: Position) => void;
  /** Registra un nuevo tamaño del viewport y acota todas las ventanas abiertas. */
  setViewport: (viewport: Size) => void;
  /** Configura si las ventanas nuevas deben abrir maximizadas por defecto (ej. modo tablet). */
  setPreferMaximized: (preferMaximized: boolean) => void;
  /** Cierra todas las ventanas abiertas ("Restablecer escritorio"). */
  resetDesktop: () => void;
}

function getConstraints(viewport: Size): ViewportConstraints {
  return { viewport, taskbarHeight: DEFAULT_TASKBAR_HEIGHT };
}

function extractCoreState(state: WindowStoreState): WindowsState {
  return {
    windows: state.windows,
    focusedId: state.focusedId,
    nextZIndex: state.nextZIndex,
    nextInstanceSeq: state.nextInstanceSeq,
  };
}

/**
 * Store global de ventanas de JuanjoOS consumido por el escritorio, la barra de
 * tareas y los marcos de ventana.
 */
export const useWindowStore = create<WindowStoreState>((set) => ({
  ...createInitialWindowsState(),
  viewport: DEFAULT_VIEWPORT,
  preferMaximized: false,

  openApp: (app, options) =>
    set((state) => ({
      ...openWindow(extractCoreState(state), app, getConstraints(state.viewport), {
        props: options?.props,
        maximized: options?.maximized ?? state.preferMaximized,
      }),
    })),

  closeWindow: (windowId) =>
    set((state) => ({
      ...closeWindow(extractCoreState(state), windowId),
    })),

  focusWindow: (windowId) =>
    set((state) => ({
      ...focusWindow(extractCoreState(state), windowId),
    })),

  minimizeWindow: (windowId) =>
    set((state) => ({
      ...minimizeWindow(extractCoreState(state), windowId),
    })),

  toggleMaximize: (windowId) =>
    set((state) => ({
      ...toggleMaximize(extractCoreState(state), windowId),
    })),

  toggleFromTaskbar: (windowId) =>
    set((state) => ({
      ...toggleWindowFromTaskbar(extractCoreState(state), windowId),
    })),

  moveWindow: (windowId, position) =>
    set((state) => ({
      ...moveWindow(extractCoreState(state), windowId, position, getConstraints(state.viewport)),
    })),

  resizeWindow: (windowId, size, position) =>
    set((state) => ({
      ...resizeWindow(
        extractCoreState(state),
        windowId,
        size,
        getConstraints(state.viewport),
        position,
      ),
    })),

  setViewport: (viewport) =>
    set((state) => ({
      viewport,
      ...clampAllWindowsToViewport(extractCoreState(state), getConstraints(viewport)),
    })),

  setPreferMaximized: (preferMaximized) => set({ preferMaximized }),

  resetDesktop: () =>
    set(() => ({
      ...createInitialWindowsState(),
    })),
}));
