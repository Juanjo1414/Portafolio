/**
 * Gestor de ventanas (lógica pura).
 *
 * Aquí vive toda la lógica que decide cómo se comportan las ventanas del escritorio:
 * abrirlas, cerrarlas, enfocarlas, minimizarlas, restaurarlas, maximizarlas,
 * moverlas, redimensionarlas y adaptarlas si cambia el tamaño de la pantalla.
 *
 * No conoce React ni el DOM: cada función recibe el estado actual y devuelve un
 * estado nuevo inmutable. `src/stores/window-store.ts` actúa como adaptador
 * delgado que conecta estas funciones con la interfaz.
 */

import { cascadePosition, clampSizeToViewport, clampToViewport } from './layout';
import type {
  Position,
  Size,
  ViewportConstraints,
  WindowAppSpec,
  WindowsState,
  WindowState,
} from './types';

/** Base inicial de z-index para las ventanas del escritorio. */
export const BASE_Z_INDEX = 10;

/**
 * Umbral a partir del cual se compactan los z-index para evitar que crezcan
 * indefinidamente y puedan interferir con capas fijas (barra de tareas, modales o toasts).
 */
export const Z_INDEX_NORMALIZATION_THRESHOLD = 500;

/**
 * Crea el estado inicial vacío del gestor de ventanas.
 *
 * @returns Estado inicial sin ventanas abiertas.
 */
export function createInitialWindowsState(): WindowsState {
  return {
    windows: [],
    focusedId: null,
    nextZIndex: BASE_Z_INDEX,
    nextInstanceSeq: 1,
  };
}

/**
 * Encuentra el identificador de la ventana visible (no minimizada) con mayor `zIndex`.
 *
 * @param windows  Lista de ventanas candidatas.
 * @returns El ID de la ventana superior visible, o `null` si no hay ninguna.
 */
function findTopVisibleWindowId(windows: readonly WindowState[]): string | null {
  let top: WindowState | null = null;
  for (const win of windows) {
    if (win.status === 'minimized') continue;
    if (!top || win.zIndex > top.zIndex) {
      top = win;
    }
  }
  return top ? top.id : null;
}

/**
 * Compacta los valores `zIndex` manteniendo exactamente el orden relativo actual
 * cuando el contador supera `Z_INDEX_NORMALIZATION_THRESHOLD`.
 *
 * @param state  Estado potencialmente con z-index altos.
 * @returns Estado con z-index normalizados si superó el umbral, o el mismo estado.
 */
function normalizeZIndicesIfNeeded(state: WindowsState): WindowsState {
  if (state.nextZIndex < Z_INDEX_NORMALIZATION_THRESHOLD) {
    return state;
  }

  const sortedIds = [...state.windows].sort((a, b) => a.zIndex - b.zIndex).map((win) => win.id);

  const zIndexById = new Map<string, number>();
  sortedIds.forEach((id, index) => {
    zIndexById.set(id, BASE_Z_INDEX + index);
  });

  return {
    ...state,
    windows: state.windows.map((win) => ({
      ...win,
      zIndex: zIndexById.get(win.id) ?? BASE_Z_INDEX,
    })),
    nextZIndex: BASE_Z_INDEX + sortedIds.length,
  };
}

/**
 * Abre una app en una ventana nueva o enfoca/restaura la existente si es `singleton`.
 *
 * Si se pasan nuevas `props` al abrir una app `singleton` ya abierta (por ejemplo,
 * abrir Proyectos directamente en un proyecto concreto desde el buscador), esas
 * `props` se actualizan en la ventana existente.
 *
 * @param state        Estado actual del gestor de ventanas.
 * @param app          Especificación de la aplicación a abrir.
 * @param constraints  Dimensiones del viewport y barra de tareas.
 * @param options      Opciones de apertura (`props`, `maximized` para tablet o generador de ID).
 * @returns El nuevo estado con la ventana abierta y enfocada.
 */
export function openWindow(
  state: WindowsState,
  app: WindowAppSpec,
  constraints: ViewportConstraints,
  options?: {
    props?: Record<string, unknown>;
    maximized?: boolean;
    id?: string;
  },
): WindowsState {
  if (app.singleton) {
    const existing = state.windows.find((win) => win.appId === app.id);
    if (existing) {
      const updated = state.windows.map((win) => {
        if (win.id !== existing.id) return win;
        return {
          ...restoreIfMinimized(win),
          props: options?.props !== undefined ? options.props : win.props,
        };
      });
      return focusWindow({ ...state, windows: updated }, existing.id);
    }
  }

  const safeSize = clampSizeToViewport(app.defaultSize, app.minSize, constraints);
  const position = cascadePosition(state.windows, safeSize, constraints);
  const instanceId = options?.id ?? `${app.id}-${state.nextInstanceSeq}`;

  const newWindow: WindowState = {
    id: instanceId,
    appId: app.id,
    title: app.title,
    position,
    size: safeSize,
    minSize: app.minSize,
    zIndex: state.nextZIndex,
    status: options?.maximized ? 'maximized' : 'normal',
    props: options?.props,
  };

  return normalizeZIndicesIfNeeded({
    windows: [...state.windows, newWindow],
    focusedId: newWindow.id,
    nextZIndex: state.nextZIndex + 1,
    nextInstanceSeq: state.nextInstanceSeq + 1,
  });
}

/** Devuelve la ventana visible, con el tamaño que tenía antes de minimizarse. */
function restoreIfMinimized(win: WindowState): WindowState {
  if (win.status !== 'minimized') return win;
  return { ...win, status: win.restoreStatus ?? 'normal', restoreStatus: undefined };
}

/**
 * Trae al frente una ventana existente y la restaura si estaba minimizada.
 *
 * @param state     Estado actual del gestor.
 * @param windowId  Identificador de la ventana a enfocar.
 * @returns El nuevo estado con la ventana enfocada, o el mismo estado si no existe.
 */
export function focusWindow(state: WindowsState, windowId: string): WindowsState {
  const target = state.windows.find((win) => win.id === windowId);
  if (!target) {
    return state;
  }

  if (state.focusedId === windowId && target.status !== 'minimized') {
    return state;
  }

  const nextWindows = state.windows.map((win) => {
    if (win.id !== windowId) return win;
    return {
      ...restoreIfMinimized(win),
      zIndex: state.nextZIndex,
    };
  });

  return normalizeZIndicesIfNeeded({
    ...state,
    windows: nextWindows,
    focusedId: windowId,
    nextZIndex: state.nextZIndex + 1,
  });
}

/**
 * Cierra una ventana y transfiere el foco a la siguiente ventana visible con mayor `zIndex`.
 *
 * @param state     Estado actual del gestor.
 * @param windowId  Identificador de la ventana a cerrar.
 * @returns El nuevo estado sin la ventana cerrada.
 */
export function closeWindow(state: WindowsState, windowId: string): WindowsState {
  const exists = state.windows.some((win) => win.id === windowId);
  if (!exists) {
    return state;
  }

  const remaining = state.windows.filter((win) => win.id !== windowId);
  const nextFocusedId =
    state.focusedId === windowId ? findTopVisibleWindowId(remaining) : state.focusedId;

  return {
    ...state,
    windows: remaining,
    focusedId: nextFocusedId,
  };
}

/**
 * Minimiza una ventana hacia la barra de tareas y mueve el foco a la siguiente visible.
 *
 * @param state     Estado actual del gestor.
 * @param windowId  Identificador de la ventana a minimizar.
 * @returns El nuevo estado con la ventana minimizada.
 */
export function minimizeWindow(state: WindowsState, windowId: string): WindowsState {
  const target = state.windows.find((win) => win.id === windowId);
  if (!target || target.status === 'minimized') {
    return state;
  }
  const restoreStatus = target.status;

  const nextWindows = state.windows.map((win) =>
    win.id === windowId ? { ...win, status: 'minimized' as const, restoreStatus } : win,
  );

  const nextFocusedId =
    state.focusedId === windowId ? findTopVisibleWindowId(nextWindows) : state.focusedId;

  return {
    ...state,
    windows: nextWindows,
    focusedId: nextFocusedId,
  };
}

/**
 * Alterna el estado de una ventana desde la barra de tareas:
 * - Si estaba minimizada, la restaura y la enfoca.
 * - Si estaba enfocada y visible, la minimiza.
 * - Si estaba visible en segundo plano, la trae al frente.
 *
 * @param state     Estado actual del gestor.
 * @param windowId  Identificador de la ventana pulsada en la barra de tareas.
 * @returns El nuevo estado resultante.
 */
export function toggleWindowFromTaskbar(state: WindowsState, windowId: string): WindowsState {
  const target = state.windows.find((win) => win.id === windowId);
  if (!target) {
    return state;
  }

  if (target.status === 'minimized') {
    return focusWindow(state, windowId);
  }

  if (state.focusedId === windowId) {
    return minimizeWindow(state, windowId);
  }

  return focusWindow(state, windowId);
}

/**
 * Alterna entre estado `normal` y `maximized` para una ventana, enfocándola en el proceso.
 *
 * @param state     Estado actual del gestor.
 * @param windowId  Identificador de la ventana.
 * @returns El nuevo estado con la ventana maximizada o restaurada.
 */
export function toggleMaximize(state: WindowsState, windowId: string): WindowsState {
  const target = state.windows.find((win) => win.id === windowId);
  if (!target) {
    return state;
  }

  const nextStatus = target.status === 'maximized' ? ('normal' as const) : ('maximized' as const);
  const nextWindows = state.windows.map((win) =>
    win.id === windowId
      ? {
          ...win,
          status: nextStatus,
          zIndex: state.nextZIndex,
        }
      : win,
  );

  return normalizeZIndicesIfNeeded({
    ...state,
    windows: nextWindows,
    focusedId: windowId,
    nextZIndex: state.nextZIndex + 1,
  });
}

/**
 * Mueve una ventana a una nueva posición acotada dentro del área visible.
 * Si la ventana está maximizada no se mueve (para evitar saltos inesperados).
 *
 * @param state        Estado actual del gestor.
 * @param windowId     Identificador de la ventana.
 * @param position     Posición objetivo en píxeles.
 * @param constraints  Dimensiones del viewport y barra de tareas.
 * @returns El nuevo estado con la posición acotada.
 */
export function moveWindow(
  state: WindowsState,
  windowId: string,
  position: Position,
  constraints: ViewportConstraints,
): WindowsState {
  const target = state.windows.find((win) => win.id === windowId);
  if (!target || target.status === 'maximized') {
    return state;
  }

  const clamped = clampToViewport(position, target.size, target.minSize, constraints);
  const nextWindows = state.windows.map((win) =>
    win.id === windowId ? { ...win, position: clamped.position } : win,
  );

  return {
    ...state,
    windows: nextWindows,
  };
}

/**
 * Redimensiona una ventana respetando `minSize` y los límites del viewport.
 *
 * @param state        Estado actual del gestor.
 * @param windowId     Identificador de la ventana.
 * @param size         Tamaño objetivo en píxeles.
 * @param constraints  Dimensiones del viewport y barra de tareas.
 * @param position     Posición opcional actualizada (útil cuando se redimensiona desde bordes norte/oeste).
 * @returns El nuevo estado con las nuevas dimensiones seguras.
 */
export function resizeWindow(
  state: WindowsState,
  windowId: string,
  size: Size,
  constraints: ViewportConstraints,
  position?: Position,
): WindowsState {
  const target = state.windows.find((win) => win.id === windowId);
  if (!target || target.status === 'maximized') {
    return state;
  }

  const clamped = clampToViewport(position ?? target.position, size, target.minSize, constraints);
  const nextWindows = state.windows.map((win) =>
    win.id === windowId
      ? {
          ...win,
          position: clamped.position,
          size: clamped.size,
        }
      : win,
  );

  return {
    ...state,
    windows: nextWindows,
  };
}

/**
 * Recalcula las posiciones y tamaños de todas las ventanas abiertas cuando el
 * navegador cambia de tamaño, garantizando que ninguna quede inaccesible.
 *
 * @param state        Estado actual del gestor.
 * @param constraints  Nuevas dimensiones del viewport.
 * @returns El nuevo estado con todas las ventanas dentro de pantalla.
 */
export function clampAllWindowsToViewport(
  state: WindowsState,
  constraints: ViewportConstraints,
): WindowsState {
  if (state.windows.length === 0) {
    return state;
  }

  const nextWindows = state.windows.map((win) => {
    const clamped = clampToViewport(win.position, win.size, win.minSize, constraints);
    return {
      ...win,
      position: clamped.position,
      size: clamped.size,
    };
  });

  return {
    ...state,
    windows: nextWindows,
  };
}
