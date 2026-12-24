/**
 * Definiciones registrables de logros / XP de JuanjoOS (`src/core/achievements/`).
 *
 * Para añadir un logro nuevo basta con agregar una entrada en `ACHIEVEMENTS`
 * sin modificar el motor ni la app visual.
 */

/** Eventos de exploración que pueden desbloquear logros opcionales. */
export type AchievementEvent =
  | 'entered-desktop'
  | 'opened-3-apps'
  | 'ai-chatted'
  | 'theme-changed'
  | 'terminal-used'
  | 'recruiter-mode';

/** Definición declarativa de un logro gamificado. */
export interface AchievementDefinition {
  /** Identificador único persistido en `localStorage`. */
  readonly id: string;
  /** Evento que dispara el desbloqueo. */
  readonly event: AchievementEvent;
  /** Puntos de experiencia otorgados. */
  readonly xp: number;
  /** Título en español e inglés. */
  readonly title: { readonly es: string; readonly en: string };
  /** Descripción breve en español e inglés. */
  readonly description: { readonly es: string; readonly en: string };
}

/**
 * Catálogo oficial de logros opcionales de JuanjoOS.
 */
export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: 'first-steps',
    event: 'entered-desktop',
    xp: 20,
    title: { es: 'Primeros pasos', en: 'First steps' },
    description: {
      es: 'Entraste al portafolio interactivo de Juan José.',
      en: 'Entered Juan José’s interactive portfolio.',
    },
  },
  {
    id: 'curious',
    event: 'opened-3-apps',
    xp: 40,
    title: { es: 'Curioso', en: 'Curious explorer' },
    description: {
      es: 'Abriste al menos 3 aplicaciones diferentes.',
      en: 'Opened at least 3 different apps.',
    },
  },
  {
    id: 'hello-ai',
    event: 'ai-chatted',
    xp: 50,
    title: { es: 'Hola, IA', en: 'Hello, AI' },
    description: {
      es: 'Conversaste con el Asistente IA de JuanjoOS.',
      en: 'Chatted with the JuanjoOS AI Assistant.',
    },
  },
  {
    id: 'your-style',
    event: 'theme-changed',
    xp: 25,
    title: { es: 'A tu gusto', en: 'Your style' },
    description: {
      es: 'Personalizaste el tema o color de acento del escritorio.',
      en: 'Customized the desktop theme or accent color.',
    },
  },
  {
    id: 'hacker',
    event: 'terminal-used',
    xp: 60,
    title: { es: 'Modo terminal', en: 'Terminal explorer' },
    description: {
      es: 'Ejecutaste un comando en la Terminal interactiva.',
      en: 'Ran a command in the interactive Terminal.',
    },
  },
  {
    id: 'recruiter',
    event: 'recruiter-mode',
    xp: 35,
    title: { es: 'Reclutador', en: 'Recruiter mode' },
    description: {
      es: 'Exploraste la vista ejecutiva de hoja de vida.',
      en: 'Opened the executive recruiter resume view.',
    },
  },
];
