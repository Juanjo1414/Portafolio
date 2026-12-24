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
  'desktop.placeholderBadge': 'En construcción · Próxima fase',
  'desktop.placeholderHint':
    'Esta aplicación ya está conectada al gestor de ventanas con carga perezosa. Su vista completa se implementará en la siguiente fase.',

  'about.available': 'Disponible',
  'about.unavailable': 'Ocupado actualmente',
  'about.focusHeading': 'Áreas de enfoque',
  'about.languagesHeading': 'Idiomas',
  'about.ctaProjects': 'Ver proyectos',
  'about.ctaResume': 'Ver hoja de vida',
  'about.ctaContact': 'Contacto',

  'projects.searchLabel': 'Buscar proyectos',
  'projects.searchPlaceholder': 'Buscar por nombre, descripción o tecnología…',
  'projects.allTechnologies': 'Todas',
  'projects.featuredHeading': 'Proyectos destacados',
  'projects.moreHeading': 'Más proyectos',
  'projects.emptyTitle': 'No encontramos proyectos con ese filtro',
  'projects.emptyDescription': 'Prueba con otra palabra o limpia los filtros activos.',
  'projects.clearFilters': 'Ver todos los proyectos',
  'projects.backToList': 'Volver a proyectos',
  'projects.highlightsHeading': 'Aspectos clave',
  'projects.stackHeading': 'Tecnologías utilizadas',
  'projects.openRepo': 'Ver código',
  'projects.openDemo': 'Ver demo',
  'projects.status.produccion': 'En producción',
  'projects.status.en-desarrollo': 'En desarrollo',
  'projects.status.academico': 'Académico',
  'projects.status.archivado': 'Archivado',
  'projects.countLabel': 'proyectos',

  'resume.downloadPdf': 'Descargar hoja de vida (PDF)',
  'resume.summaryHeading': 'Perfil profesional',
  'resume.educationHeading': 'Formación académica',
  'resume.experienceHeading': 'Experiencia y programas',
  'resume.skillsHeading': 'Habilidades técnicas',
  'resume.certificationsHeading': 'Certificaciones',
  'resume.languagesHeading': 'Idiomas',
  'resume.viewCredential': 'Ver credencial',

  'contact.heading': 'Hablemos',
  'contact.subtitle':
    'Elige el canal que prefieras para escribirme sobre prácticas, proyectos o colaboraciones.',
  'contact.emailLabel': 'Correo electrónico',
  'contact.copyEmail': 'Copiar correo',
  'contact.copiedEmail': '¡Correo copiado!',
  'contact.copyError': 'No se pudo copiar automáticamente. Usa el enlace directo de correo.',
  'contact.sendEmail': 'Abrir en mi correo',
  'contact.linksHeading': 'Perfiles profesionales',
  'contact.githubLabel': 'GitHub',
  'contact.linkedinLabel': 'LinkedIn',
  'contact.websiteLabel': 'Sitio web',
  'contact.openExternal': 'Abrir enlace',
} as const;

/** Claves tipadas disponibles para el traductor de interfaz. */
export type TranslationKey = keyof typeof ES_MESSAGES;
