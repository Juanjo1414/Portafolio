/**
 * Registro central de aplicaciones de JuanjoOS (Principio Abierto/Cerrado - OCP).
 *
 * Para agregar una nueva app al sistema operativo basta con crear su carpeta en
 * `src/features/apps/<app>/` y añadir UNA sola entrada en `APPS_REGISTRY`.
 * Ni el gestor de ventanas, ni el escritorio, ni la barra de tareas ni el shell
 * móvil necesitan modificarse.
 *
 * Cada app declara `load: () => import(...)` para cargarse de forma perezosa en
 * su propio chunk de JavaScript y mantener ligero el bundle inicial.
 */

import type { ComponentType } from 'react';
import type { Locale } from '@/core/content/types';
import type { AppId, Size, WindowAppSpec } from '@/core/window-manager/types';
import type { TranslationKey } from '@/shared/i18n/es';
import { translate } from '@/shared/i18n/useT';
import type { AppIconName } from '@/shared/ui/AppIcon';

/**
 * Props estándar que recibe cualquier componente principal de una aplicación.
 */
export interface AppComponentProps {
  /** Identificador de la instancia de ventana actual. */
  windowId: string;
  /** Parámetros opcionales pasados al abrir (ej. `{ projectSlug: 'mi-proyecto' }`). */
  props?: Record<string, unknown>;
}

/**
 * Contrato declarativo que toda aplicación registrada debe cumplir (LSP).
 */
export interface AppDefinition {
  /** Identificador único de la app. */
  readonly id: AppId;
  /** Clave de traducción del título visible. */
  readonly titleKey: TranslationKey;
  /** Clave de traducción de la descripción breve bajo el título. */
  readonly shortKey: TranslationKey;
  /** Ícono vectorial de la app. */
  readonly icon: AppIconName;
  /** Tinte visual característico del distintivo de la app en el escritorio. */
  readonly badgeAccent: 'cyan' | 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate';
  /** Función de carga perezosa que importa el componente principal de la app. */
  readonly load: () => Promise<{ default: ComponentType<AppComponentProps> }>;
  /** Tamaño inicial en escritorio. */
  readonly defaultSize: Size;
  /** Tamaño mínimo permitido al redimensionar. */
  readonly minSize: Size;
  /** Si es `true`, solo admite una ventana abierta simultáneamente. */
  readonly singleton: boolean;
  /** Indica si aparece como ícono directo en el escritorio. */
  readonly showOnDesktop: boolean;
  /** Indica si forma parte del dock principal en móvil. */
  readonly showInDock: boolean;
  /** Indica si queda anclada en el dock de escritorio aunque esté cerrada. */
  readonly pinnedToDock?: boolean;
  /** Palabras clave para el buscador del menú de inicio. */
  readonly keywords: readonly string[];
}

/**
 * Catálogo oficial de aplicaciones activas en JuanjoOS.
 */
export const APPS_REGISTRY: readonly AppDefinition[] = [
  {
    id: 'about',
    titleKey: 'apps.about.title',
    shortKey: 'apps.about.short',
    icon: 'user',
    badgeAccent: 'cyan',
    load: () => import('@/features/apps/about'),
    defaultSize: { width: 680, height: 620 },
    minSize: { width: 420, height: 340 },
    singleton: true,
    showOnDesktop: true,
    showInDock: true,
    pinnedToDock: true,
    keywords: ['sobre mi', 'perfil', 'biografia', 'eia', 'juan', 'quien es'],
  },
  {
    id: 'projects',
    titleKey: 'apps.projects.title',
    shortKey: 'apps.projects.short',
    icon: 'projects',
    badgeAccent: 'indigo',
    load: () => import('@/features/apps/projects'),
    defaultSize: { width: 920, height: 660 },
    minSize: { width: 480, height: 380 },
    singleton: true,
    showOnDesktop: true,
    showInDock: true,
    pinnedToDock: true,
    keywords: ['proyectos', 'portafolio', 'codigo', 'repositorios', 'github', 'demos'],
  },
  {
    id: 'resume',
    titleKey: 'apps.resume.title',
    shortKey: 'apps.resume.short',
    icon: 'resume',
    badgeAccent: 'emerald',
    load: () => import('@/features/apps/resume'),
    defaultSize: { width: 820, height: 620 },
    minSize: { width: 440, height: 380 },
    singleton: true,
    showOnDesktop: true,
    showInDock: true,
    keywords: ['hoja de vida', 'cv', 'curriculum', 'experiencia', 'estudios', 'pdf'],
  },
  {
    id: 'contact',
    titleKey: 'apps.contact.title',
    shortKey: 'apps.contact.short',
    icon: 'contact',
    badgeAccent: 'amber',
    load: () => import('@/features/apps/contact'),
    defaultSize: { width: 680, height: 660 },
    minSize: { width: 380, height: 320 },
    singleton: true,
    showOnDesktop: true,
    showInDock: true,
    pinnedToDock: true,
    keywords: ['contacto', 'correo', 'email', 'linkedin', 'escribir'],
  },
  {
    id: 'assistant',
    titleKey: 'apps.assistant.title',
    shortKey: 'apps.assistant.short',
    icon: 'assistant',
    badgeAccent: 'rose',
    load: () => import('@/features/apps/assistant'),
    defaultSize: { width: 620, height: 560 },
    minSize: { width: 380, height: 380 },
    singleton: true,
    showOnDesktop: true,
    showInDock: false,
    pinnedToDock: true,
    keywords: ['asistente', 'ia', 'chat', 'preguntar', 'inteligencia artificial'],
  },
  {
    id: 'help',
    titleKey: 'apps.help.title',
    shortKey: 'apps.help.short',
    icon: 'help',
    badgeAccent: 'slate',
    load: () => import('@/features/apps/help'),
    defaultSize: { width: 640, height: 500 },
    minSize: { width: 380, height: 340 },
    singleton: true,
    showOnDesktop: false,
    showInDock: false,
    keywords: ['ayuda', 'guia', 'como usar', 'preguntas frecuentes', 'recorrido'],
  },
  {
    id: 'settings',
    titleKey: 'apps.settings.title',
    shortKey: 'apps.settings.short',
    icon: 'settings',
    badgeAccent: 'slate',
    load: () => import('@/features/apps/settings'),
    defaultSize: { width: 700, height: 660 },
    minSize: { width: 420, height: 360 },
    singleton: true,
    showOnDesktop: true,
    showInDock: false,
    keywords: ['configuracion', 'tema', 'oscuro', 'claro', 'color', 'acento'],
  },
  {
    id: 'terminal',
    titleKey: 'apps.terminal.title',
    shortKey: 'apps.terminal.short',
    icon: 'terminal',
    badgeAccent: 'cyan',
    load: () => import('@/features/apps/terminal'),
    defaultSize: { width: 700, height: 460 },
    minSize: { width: 420, height: 320 },
    singleton: true,
    showOnDesktop: true,
    showInDock: false,
    keywords: ['terminal', 'consola', 'cli', 'comandos', 'shell', 'developer'],
  },
  {
    id: 'achievements',
    titleKey: 'apps.achievements.title',
    shortKey: 'apps.achievements.short',
    icon: 'achievements',
    badgeAccent: 'amber',
    load: () => import('@/features/apps/achievements'),
    defaultSize: { width: 760, height: 660 },
    minSize: { width: 420, height: 360 },
    singleton: true,
    showOnDesktop: true,
    showInDock: false,
    keywords: ['logros', 'xp', 'progreso', 'medallas', 'achievements'],
  },
];

/**
 * Busca una aplicación registrada por su `AppId`.
 *
 * @param id  Identificador de la aplicación.
 * @returns La definición registrada o `undefined` si no existe.
 */
export function getAppById(id: AppId): AppDefinition | undefined {
  return APPS_REGISTRY.find((app) => app.id === id);
}

/**
 * Devuelve las aplicaciones que deben mostrarse como accesos directos en el escritorio.
 *
 * @returns Lista filtrada de aplicaciones visibles en el escritorio.
 */
export function getDesktopApps(): readonly AppDefinition[] {
  return APPS_REGISTRY.filter((app) => app.showOnDesktop);
}

/**
 * Devuelve las aplicaciones principales reservadas para el dock inferior móvil.
 *
 * @returns Lista filtrada de aplicaciones del dock móvil.
 */
export function getDockApps(): readonly AppDefinition[] {
  return APPS_REGISTRY.filter((app) => app.showInDock);
}

/**
 * Convierte una `AppDefinition` en el objeto `WindowAppSpec` puro que espera
 * `window-manager.ts`, resolviendo su título según el idioma activo.
 *
 * @param app     Definición de la aplicación registrada.
 * @param locale  Idioma activo para el título de la ventana.
 * @returns Especificación pura consumible por `openWindow`.
 */
export function toWindowAppSpec(app: AppDefinition, locale: Locale = 'es'): WindowAppSpec {
  return {
    id: app.id,
    title: translate(app.titleKey, locale),
    defaultSize: app.defaultSize,
    minSize: app.minSize,
    singleton: app.singleton,
  };
}

/**
 * Apps ancladas al dock de escritorio.
 *
 * @returns Definiciones con `pinnedToDock`, en el orden del registro.
 */
export function getPinnedApps(): readonly AppDefinition[] {
  return APPS_REGISTRY.filter((app) => app.pinnedToDock);
}
