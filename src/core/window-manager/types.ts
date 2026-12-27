/**
 * Tipos de dominio puros del gestor de ventanas (`src/core/window-manager/`).
 *
 * Este archivo define únicamente los contratos de datos que necesita la lógica
 * de ventanas (identificadores de app, coordenadas, tamaños y estados). No sabe
 * nada sobre React ni componentes visuales: el componente de cada app se asocia
 * en `src/config/apps.ts`.
 */

/**
 * Identificadores válidos de todas las aplicaciones registradas en JuanjoOS.
 */
export type AppId =
  | 'about'
  | 'resume'
  | 'projects'
  | 'contact'
  | 'assistant'
  | 'help'
  | 'terminal'
  | 'settings'
  | 'achievements';

/** Coordenadas en píxeles respecto a la esquina superior izquierda del escritorio. */
export interface Position {
  /** Distancia horizontal desde el borde izquierdo en píxeles. */
  x: number;
  /** Distancia vertical desde el borde superior en píxeles. */
  y: number;
}

/** Dimensiones en píxeles de una ventana o del área visible del navegador. */
export interface Size {
  /** Ancho en píxeles. */
  width: number;
  /** Alto en píxeles. */
  height: number;
}

/** Estado visual posible de una ventana dentro del escritorio. */
export type WindowStatus = 'normal' | 'minimized' | 'maximized';

/**
 * Metadatos mínimos que el gestor puro necesita conocer sobre una aplicación
 * para poder abrirla y acotarla dentro del escritorio.
 */
export interface WindowAppSpec {
  /** Identificador único de la app. */
  id: AppId;
  /** Título visible en la barra de título y en la barra de tareas. */
  title: string;
  /** Tamaño inicial preferido al abrir la ventana. */
  defaultSize: Size;
  /** Tamaño mínimo permitido al redimensionar. */
  minSize: Size;
  /** Si es `true`, solo puede haber una instancia abierta a la vez. */
  singleton: boolean;
}

/**
 * Estado completo de una ventana abierta en el escritorio.
 */
export interface WindowState {
  /** Identificador único de esta instancia de ventana. */
  id: string;
  /** Aplicación que vive dentro de la ventana. */
  appId: AppId;
  /** Título visible en la barra de título y barra de tareas. */
  title: string;
  /** Posición actual cuando la ventana está en modo `normal`. */
  position: Position;
  /** Tamaño actual cuando la ventana está en modo `normal`. */
  size: Size;
  /** Tamaño mínimo respetado al redimensionar. */
  minSize: Size;
  /** Orden de apilamiento vertical (mayor valor = más al frente). */
  zIndex: number;
  /** Estado actual de la ventana (`normal`, `minimized` o `maximized`). */
  status: WindowStatus;
  /** Estado al que vuelve una ventana minimizada; solo existe mientras lo está. */
  restoreStatus?: Exclude<WindowStatus, 'minimized'>;
  /** Datos opcionales pasados al abrir (por ejemplo, `{ projectSlug: 'mi-proyecto' }`). */
  props?: Record<string, unknown>;
}

/**
 * Estado inmutable administrado por el gestor de ventanas.
 */
export interface WindowsState {
  /** Lista de ventanas actualmente abiertas (incluidas las minimizadas). */
  windows: WindowState[];
  /** Identificador de la ventana con el foco activo, o `null` si no hay ninguna visible. */
  focusedId: string | null;
  /** Contador creciente para asignar `zIndex` deterministas sin depender de mutaciones externas. */
  nextZIndex: number;
  /** Contador interno para construir IDs deterministas cuando no se inyecta un generador. */
  nextInstanceSeq: number;
}

/**
 * Restricciones del escritorio usadas para posicionar y limitar ventanas.
 */
export interface ViewportConstraints {
  /** Tamaño total del área de trabajo en píxeles. */
  viewport: Size;
  /** Altura reservada para la barra de tareas en píxeles (por defecto `64`). */
  taskbarHeight?: number;
}
