/**
 * Diccionario de textos de interfaz en inglés (preparado para i18n completo en Fase 8).
 */

import type { TranslationKey } from './es';

/**
 * Mapa de claves de traducción en inglés con respaldo automático en español.
 */
export const EN_MESSAGES: Record<TranslationKey, string> = {
  'apps.about.title': 'About me',
  'apps.about.short': 'Profile & focus',
  'apps.projects.title': 'Projects',
  'apps.projects.short': 'Technical work',
  'apps.resume.title': 'Resume',
  'apps.resume.short': 'CV & education',
  'apps.contact.title': 'Contact',
  'apps.contact.short': 'Get in touch',
  'apps.assistant.title': 'AI Assistant',
  'apps.assistant.short': 'Ask anything',
  'apps.help.title': 'Help',
  'apps.help.short': 'Site guide',
  'apps.settings.title': 'Settings',
  'apps.settings.short': 'Theme & accent',
  'apps.terminal.title': 'Terminal',
  'apps.terminal.short': 'For power users',
  'apps.achievements.title': 'Achievements',
  'apps.achievements.short': 'Progress',

  'window.minimize': 'Minimize',
  'window.maximize': 'Maximize',
  'window.restore': 'Restore size',
  'window.close': 'Close',
  'window.loading': 'Opening app…',
  'window.resizeHint': 'Drag to resize window',

  'taskbar.start': 'Start',
  'taskbar.resumeShortcut': 'Resume',
  'taskbar.helpShortcut': 'Help',
  'taskbar.themeToggleDark': 'Switch to light mode',
  'taskbar.themeToggleLight': 'Switch to dark mode',
  'taskbar.regionLabel': 'JuanjoOS taskbar',

  'desktop.regionLabel': 'JuanjoOS desktop',
  'desktop.emptyTitle': 'Looking for something?',
  'desktop.emptyDescription':
    'Click any icon on the left once or open the Resume directly from the bottom bar.',
  'desktop.openResumeCta': 'View resume',
  'desktop.openProjectsCta': 'View projects',
  'desktop.placeholderBadge': 'In progress · Phase 3',
  'desktop.placeholderHint':
    'This app is already wired into the lazy-loaded window manager. Its full view will be built in the next phase.',
};
