/**
 * Diccionario de textos de interfaz en español (idioma principal de JuanjoOS).
 *
 * Todos los textos visibles de la interfaz viven aquí y se redactan en lenguaje
 * cotidiano, sin jerga técnica innecesaria (`AGENTS.md`, sección 7).
 */

/**
 * Mapa completo de claves de traducción en español.
 */
export const ES_MESSAGES = {
  'apps.about.title': 'Sobre mí',
  'apps.about.short': 'Perfil y enfoque',
  'apps.projects.title': 'Proyectos',
  'apps.projects.short': 'Trabajo técnico',
  'apps.resume.title': 'Hoja de vida',
  'apps.resume.short': 'CV y formación',
  'apps.contact.title': 'Contacto',
  'apps.contact.short': 'Escríbeme',
  'apps.assistant.title': 'Asistente IA',
  'apps.assistant.short': 'Pregúntame',
  'apps.help.title': 'Ayuda',
  'apps.help.short': 'Guía del sitio',
  'apps.settings.title': 'Configuración',
  'apps.settings.short': 'Tema y acento',
  'apps.terminal.title': 'Terminal',
  'apps.terminal.short': 'Para curiosos',
  'apps.achievements.title': 'Logros',
  'apps.achievements.short': 'Progreso',

  'window.minimize': 'Minimizar',
  'window.maximize': 'Agrandar',
  'window.restore': 'Tamaño normal',
  'window.close': 'Cerrar',
  'window.loading': 'Abriendo aplicación…',
  'window.resizeHint': 'Arrastra para cambiar el tamaño de la ventana',

  'taskbar.start': 'Inicio',
  'taskbar.resumeShortcut': 'Hoja de vida',
  'taskbar.helpShortcut': 'Ayuda',
  'taskbar.themeToggleDark': 'Cambiar a modo claro',
  'taskbar.themeToggleLight': 'Cambiar a modo oscuro',
  'taskbar.regionLabel': 'Barra de tareas de JuanjoOS',

  'desktop.regionLabel': 'Escritorio de JuanjoOS',
  'desktop.emptyTitle': '¿Buscas algo?',
  'desktop.emptyDescription':
    'Haz un solo clic en cualquier ícono de la izquierda o abre directamente la Hoja de vida en la barra inferior.',
  'desktop.openResumeCta': 'Ver hoja de vida',
  'desktop.openProjectsCta': 'Ver proyectos',
  'desktop.placeholderBadge': 'En construcción · Fase 3',
  'desktop.placeholderHint':
    'Esta aplicación ya está conectada al gestor de ventanas con carga perezosa. Su vista completa se implementará en la siguiente fase.',
} as const;

/** Claves tipadas disponibles para el traductor de interfaz. */
export type TranslationKey = keyof typeof ES_MESSAGES;
