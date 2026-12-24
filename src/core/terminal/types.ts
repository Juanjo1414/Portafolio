/**
 * Tipos de dominio puros para la terminal interactiva de JuanjoOS (`src/core/terminal/`).
 */

import type { Locale, PortfolioContent } from '../content/types';
import type { AppId } from '../window-manager/types';

/** Contexto inyectado a cada comando al ejecutarse. */
export interface TerminalContext {
  /** Contenido oficial cargado desde `content/*.json`. */
  content: PortfolioContent;
  /** Idioma activo del sistema operativo. */
  locale: Locale;
  /** Historial de comandos ejecutados previamente. */
  history: readonly string[];
}

/** Efecto colateral seguro que un comando solicita a la UI de la Terminal. */
export type TerminalEffect =
  | { type: 'clear' }
  | { type: 'open_app'; appId: AppId; props?: Record<string, unknown> }
  | { type: 'set_theme'; theme: 'dark' | 'light' };

/** Resultado estructurado devuelto por cualquier comando de la terminal. */
export interface TerminalResult {
  /** Líneas de salida mostradas al usuario en la consola. */
  lines: string[];
  /** Efecto opcional para ejecutar en la UI (abrir app, limpiar, cambiar tema). */
  effect?: TerminalEffect;
}

/** Contrato declarativo de un comando registrable (Principio Abierto/Cerrado - OCP). */
export interface TerminalCommand {
  /** Nombre principal del comando (en minúsculas). */
  readonly name: string;
  /** Breve descripción mostrada por `help`. */
  readonly description: string;
  /** Ejecuta la lógica pura del comando con sus argumentos. */
  execute(args: readonly string[], ctx: TerminalContext): TerminalResult;
}
