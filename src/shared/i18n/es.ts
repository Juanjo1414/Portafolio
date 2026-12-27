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

  'boot.status': 'Preparando el portafolio…',
  'boot.skip': 'Saltar',

  'login.enter': 'Entrar',
  'login.recruiterCta': 'Ver hoja de vida (Modo reclutador)',
  'login.noPasswordNote': 'Acceso abierto como visitante · No requiere contraseña',

  'taskbar.openWindows': 'Ventanas abiertas',
  'taskbar.currentTime': 'Hora actual',
  'taskbar.start': 'Inicio',
  'taskbar.resumeShortcut': 'Hoja de vida',
  'taskbar.helpShortcut': 'Ayuda',
  'taskbar.themeToggleDark': 'Cambiar a modo claro',
  'taskbar.themeToggleLight': 'Cambiar a modo oscuro',
  'taskbar.regionLabel': 'Barra de tareas de JuanjoOS',

  'startMenu.regionLabel': 'Menú de inicio de JuanjoOS',
  'startMenu.searchLabel': 'Buscar en JuanjoOS',
  'startMenu.searchPlaceholder': 'Buscar apps o proyectos…',
  'startMenu.appsHeading': 'Aplicaciones',
  'startMenu.resultsHeading': 'Resultados',
  'startMenu.noResults': 'No encontramos coincidencias para esa búsqueda.',
  'startMenu.downloadCv': 'Descargar hoja de vida',
  'startMenu.recruiterMode': 'Modo reclutador',
  'startMenu.kind.app': 'App',
  'startMenu.kind.project': 'Proyecto',
  'startMenu.kind.skill': 'Habilidad',

  'desktop.appsLabel': 'Aplicaciones del escritorio',
  'desktop.regionLabel': 'Escritorio de JuanjoOS',
  'desktop.openResumeCta': 'Ver hoja de vida',
  'desktop.openProjectsCta': 'Ver proyectos',

  'welcome.greeting': 'Hola, soy',
  'welcome.subtitle':
    'Este es mi portafolio, diseñado como un escritorio sencillo. Haz un solo clic en cualquiera de estas opciones para empezar:',
  'welcome.ctaResume': 'Ver mi hoja de vida',
  'welcome.ctaProjects': 'Ver mis proyectos',
  'welcome.ctaAssistant': 'Preguntarle al asistente',
  'welcome.ctaExplore': 'Explorar por mi cuenta',
  'welcome.startTour': '¿Primera vez aquí? Te muestro cómo funciona',

  'tour.stepLabel': 'Paso',
  'tour.next': 'Siguiente',
  'tour.finish': 'Entendido, empezar',
  'tour.skip': 'Saltar recorrido',
  'tour.step1.title': 'Un solo clic abre cada sección',
  'tour.step1.body':
    'A la izquierda tienes los íconos principales (Sobre mí, Proyectos, Hoja de vida, Contacto). Solo necesitas hacer un clic para abrirlos.',
  'tour.step2.title': 'Ventanas fáciles de controlar',
  'tour.step2.body':
    'En la barra inferior verás el nombre de cada ventana abierta. Si minimizas una, vuelve a aparecer con un clic en su nombre.',
  'tour.step3.title': 'Menú de inicio y buscador rápido',
  'tour.step3.body':
    'Pulsa «Inicio» o presiona Ctrl + K en cualquier momento para buscar proyectos, habilidades o abrir la hoja de vida.',
  'tour.step4.title': 'Hoja de vida y Ayuda siempre visibles',
  'tour.step4.body':
    'En la esquina inferior derecha siempre tienes el acceso directo a la Hoja de vida y el botón de Ayuda (?) por si necesitas orientación.',

  'hint.inactivity': 'Toca aquí para conocerme',
  'hint.dismiss': 'Cerrar sugerencia',

  'help.heading': '¿Cómo usar este portafolio?',
  'help.subtitle': 'Respuestas rápidas en lenguaje cotidiano para moverte sin complicaciones.',
  'help.allCategories': 'Todas',
  'help.category.navegacion': 'Navegación',
  'help.category.cv': 'Hoja de vida',
  'help.category.proyectos': 'Proyectos',
  'help.category.asistente': 'Asistente',
  'help.category.accesibilidad': 'Accesibilidad',
  'help.repeatTour': 'Repetir recorrido guiado',
  'help.resetDesktop': 'Restablecer escritorio',
  'help.openAssistant': 'Preguntarle al asistente',

  'notifications.regionLabel': 'Notificaciones',
  'notifications.close': 'Cerrar notificación',
  'notifications.welcomeTitle': '¡Bienvenido a JuanjoOS!',
  'notifications.welcomeBody':
    'Haz un clic en cualquier ícono o usa Ctrl + K para buscar proyectos y habilidades.',

  'settings.appearanceHeading': 'Apariencia y experiencia',
  'settings.appearanceSubtitle':
    'Personaliza tema, color de acento, fondo, animaciones e idioma. Tus cambios se guardan automáticamente.',
  'settings.themeHeading': 'Tema visual',
  'settings.theme.dark': 'Oscuro',
  'settings.theme.light': 'Claro',
  'settings.theme.system': 'Sistema',
  'settings.accentHeading': 'Color de acento',
  'settings.wallpaperHeading': 'Fondo del escritorio',
  'settings.wallpaper.valley': 'Valle de Aburrá',
  'settings.wallpaper.aurora': 'Aurora',
  'settings.wallpaper.minimal': 'Color plano',
  'settings.motionHeading': 'Animaciones',
  'settings.motionToggle': 'Reducir animaciones y movimiento del fondo',
  'settings.languageHeading': 'Idioma',
  'settings.actionsHeading': 'Acciones rápidas',
  'settings.repeatTour': 'Repetir recorrido guiado',
  'settings.resetDesktop': 'Restablecer escritorio (cerrar ventanas)',

  'about.available': 'Disponible',
  'about.unavailable': 'Ocupado actualmente',
  'about.focusHeading': 'Áreas de enfoque',
  'about.languagesHeading': 'Idiomas',
  'about.ctaProjects': 'Ver proyectos',
  'about.ctaResume': 'Ver hoja de vida',
  'about.ctaContact': 'Contacto',

  'projects.searchLabel': 'Buscar proyectos',
  'projects.searchPlaceholder': 'Buscar por nombre, descripción o tecnología…',
  'projects.filterLabel': 'Filtrar por tecnología',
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

  'mobile.regionLabel': 'Inicio móvil de JuanjoOS',
  'mobile.backHome': 'Inicio',
  'mobile.backHomeAria': 'Volver al inicio',
  'mobile.appsHeading': 'Explorar',
  'mobile.dockLabel': 'Accesos principales',
  'mobile.viewResume': 'Ver hoja de vida',
  'mobile.helpAria': 'Abrir ayuda',
  'mobile.dateLabel': 'Fecha actual',

  'assistant.disclaimer':
    'Las respuestas las genera una IA a partir del portafolio oficial. Para algo importante, escríbele a Juan.',
  'assistant.greetingTitle': 'Pregúntame sobre Juan o sobre este sitio',
  'assistant.greetingBody':
    'Puedo resumir proyectos, tecnologías, formación o cómo moverte por JuanjoOS. También puedo darte un botón para abrir una sección.',
  'assistant.suggestion.projects': '¿Qué proyectos ha hecho?',
  'assistant.suggestion.stack': '¿Cuál es su stack?',
  'assistant.suggestion.contact': '¿Cómo lo contacto?',
  'assistant.suggestion.site': '¿Cómo se construyó este sitio?',
  'assistant.inputLabel': 'Escribe tu pregunta',
  'assistant.inputPlaceholder': 'Pregunta sobre proyectos, habilidades o cómo usar el sitio…',
  'assistant.send': 'Enviar',
  'assistant.thinking': 'Escribiendo respuesta…',
  'assistant.open': 'Abrir',
  'assistant.retry': 'Reintentar',
  'assistant.errorTooLong':
    'Tu mensaje es demasiado largo (máximo 800 caracteres). Resume un poco tu pregunta e intenta de nuevo.',
  'assistant.errorGeneric':
    'No pude responder en este momento. Puedes reintentar, ver la Hoja de vida o ir a Contacto.',

  'recruiter.banner': 'Modo reclutador · Vista rápida',
  'recruiter.backToOs': 'Volver al escritorio',
  'recruiter.print': 'Imprimir / Guardar PDF',
  'recruiter.downloadPdf': 'Descargar PDF',

  'terminal.subtitle':
    'Consola interactiva opcional para perfiles técnicos. Escribe help para ver los comandos disponibles.',
  'terminal.inputLabel': 'Comando de terminal',
  'terminal.placeholder': 'Escribe «help» y presiona Enter',
  'terminal.run': 'Ejecutar',
  'terminal.quickHeading': 'Comandos rápidos',

  'achievements.heading': 'Logros de exploración',
  'achievements.subtitle':
    'Descubre funciones ocultas de JuanjoOS mientras exploras el portafolio.',
  'achievements.xpLabel': 'XP acumulado',
  'achievements.unlocked': 'Desbloqueado',
  'achievements.locked': 'Por descubrir',
  'achievements.toastPrefix': 'Logro desbloqueado',

  'contact.formHeading': 'Enviar un mensaje directo',
  'contact.formSubtitle': 'Tu mensaje me llega directo al correo.',
  'contact.formName': 'Tu nombre',
  'contact.formEmail': 'Tu correo',
  'contact.formMessage': 'Mensaje',
  'contact.formSubmit': 'Enviar mensaje',
  'contact.formSending': 'Enviando…',
  'contact.formSuccess': '¡Gracias! Tu mensaje fue enviado correctamente.',
  'contact.formError': 'No se pudo enviar. Tu mensaje sigue aquí: envíalo desde tu correo.',
  'contact.formSendByEmail': 'Enviar desde mi correo',

  'settings.accent.cyan': 'Cian',
  'settings.accent.emerald': 'Esmeralda',
  'settings.accent.indigo': 'Índigo',
  'settings.accent.amber': 'Ámbar',
  'settings.accent.rose': 'Coral',

  'search.clear': 'Limpiar búsqueda',
  'help.filterLabel': 'Filtrar preguntas de ayuda',
  'projects.screenshot': 'captura',

  'assistant.errorRateLimited':
    'Has hecho muchas preguntas por ahora. Intenta más tarde, mira la Hoja de vida o escribe por Contacto.',
  'contact.formRateLimited':
    'Has enviado varios mensajes seguidos. Intenta de nuevo en unos minutos.',
  'contact.formInvalid': 'Revisa tu nombre, tu correo y el mensaje (mínimo 10 caracteres).',

  'notFound.title': 'Página no encontrada',
  'notFound.body':
    'La dirección no existe o cambió. Puedes volver al inicio o ver la hoja de vida.',
  'notFound.home': 'Ir al inicio',

  'taskbar.langToggle': 'Cambiar idioma',
} as const;

/** Claves tipadas disponibles para el traductor de interfaz. */
export type TranslationKey = keyof typeof ES_MESSAGES;
