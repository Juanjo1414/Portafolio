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

  'boot.status': 'Preparing portfolio…',
  'boot.skip': 'Skip',

  'login.enter': 'Enter',
  'login.recruiterCta': 'View resume (Recruiter mode)',
  'login.noPasswordNote': 'Open guest access · No password required',

  'taskbar.openWindows': 'Open windows',
  'taskbar.currentTime': 'Current time',
  'taskbar.start': 'Start',
  'taskbar.resumeShortcut': 'Resume',
  'taskbar.helpShortcut': 'Help',
  'taskbar.themeToggleDark': 'Switch to light mode',
  'taskbar.themeToggleLight': 'Switch to dark mode',
  'taskbar.regionLabel': 'JuanjoOS taskbar',

  'startMenu.regionLabel': 'JuanjoOS start menu',
  'startMenu.searchLabel': 'Search JuanjoOS',
  'startMenu.searchPlaceholder': 'Search apps or projects…',
  'startMenu.appsHeading': 'Applications',
  'startMenu.resultsHeading': 'Results',
  'startMenu.noResults': 'No matches found for your search.',
  'startMenu.downloadCv': 'Download resume',
  'startMenu.recruiterMode': 'Recruiter mode',
  'startMenu.kind.app': 'App',
  'startMenu.kind.project': 'Project',
  'startMenu.kind.skill': 'Skill',

  'desktop.appsLabel': 'Desktop apps',
  'desktop.regionLabel': 'JuanjoOS desktop',
  'desktop.openResumeCta': 'View resume',
  'desktop.openProjectsCta': 'View projects',

  'welcome.greeting': 'Hi, I am',
  'welcome.subtitle':
    'This is my portfolio, designed like a simple desktop. Click any option below to get started:',
  'welcome.ctaResume': 'View my resume',
  'welcome.ctaProjects': 'Explore projects',
  'welcome.ctaAssistant': 'Ask the AI assistant',
  'welcome.ctaExplore': 'Explore on my own',
  'welcome.startTour': 'First time here? Take a quick tour',

  'tour.stepLabel': 'Step',
  'tour.next': 'Next',
  'tour.finish': 'Got it, start',
  'tour.skip': 'Skip tour',
  'tour.step1.title': 'One click opens any section',
  'tour.step1.body':
    'On the left you will find the main icons (About me, Projects, Resume, Contact). A single click opens each one.',
  'tour.step2.title': 'Easy-to-control windows',
  'tour.step2.body':
    'The bottom bar displays the name of every open window. If you minimize one, click its name to bring it back.',
  'tour.step3.title': 'Start menu and quick search',
  'tour.step3.body':
    'Click Start or press Ctrl + K anytime to search projects, skills, or jump straight to the resume.',
  'tour.step4.title': 'Resume and Help always visible',
  'tour.step4.body':
    'In the bottom right corner you always have quick access to the Resume and the Help (?) guide.',

  'hint.inactivity': 'Click here to meet me',
  'hint.dismiss': 'Dismiss hint',

  'help.heading': 'How to use this portfolio?',
  'help.subtitle': 'Quick answers in plain language so you can navigate effortlessly.',
  'help.allCategories': 'All',
  'help.category.navegacion': 'Navigation',
  'help.category.cv': 'Resume',
  'help.category.proyectos': 'Projects',
  'help.category.asistente': 'Assistant',
  'help.category.accesibilidad': 'Accessibility',
  'help.repeatTour': 'Replay guided tour',
  'help.resetDesktop': 'Reset desktop',
  'help.openAssistant': 'Ask the AI assistant',

  'notifications.regionLabel': 'Notifications',
  'notifications.close': 'Dismiss notification',
  'notifications.welcomeTitle': 'Welcome to JuanjoOS!',
  'notifications.welcomeBody':
    'Click any icon once or press Ctrl + K to search projects and skills.',

  'settings.appearanceHeading': 'Appearance & experience',
  'settings.appearanceSubtitle':
    'Customize theme, accent color, wallpaper, animations and language. Changes save automatically.',
  'settings.themeHeading': 'Theme',
  'settings.theme.dark': 'Dark',
  'settings.theme.light': 'Light',
  'settings.theme.system': 'System',
  'settings.accentHeading': 'Accent color',
  'settings.wallpaperHeading': 'Desktop wallpaper',
  'settings.wallpaper.valley': 'Aburrá Valley',
  'settings.wallpaper.aurora': 'Aurora',
  'settings.wallpaper.minimal': 'Plain color',
  'settings.motionHeading': 'Animations',
  'settings.motionToggle': 'Reduce animations and background motion',
  'settings.languageHeading': 'Language',
  'settings.actionsHeading': 'Quick actions',
  'settings.repeatTour': 'Replay guided tour',
  'settings.resetDesktop': 'Reset desktop (close windows)',

  'about.available': 'Available',
  'about.unavailable': 'Currently busy',
  'about.focusHeading': 'Focus areas',
  'about.languagesHeading': 'Languages',
  'about.ctaProjects': 'View projects',
  'about.ctaResume': 'View resume',
  'about.ctaContact': 'Contact',

  'projects.searchLabel': 'Search projects',
  'projects.searchPlaceholder': 'Search by name, description or technology…',
  'projects.filterLabel': 'Filter by technology',
  'projects.allTechnologies': 'All',
  'projects.featuredHeading': 'Featured projects',
  'projects.moreHeading': 'More projects',
  'projects.emptyTitle': 'No projects match your filter',
  'projects.emptyDescription': 'Try another keyword or clear active filters.',
  'projects.clearFilters': 'Show all projects',
  'projects.backToList': 'Back to projects',
  'projects.highlightsHeading': 'Key highlights',
  'projects.stackHeading': 'Tech stack',
  'projects.openRepo': 'View code',
  'projects.openDemo': 'Live demo',
  'projects.status.produccion': 'In production',
  'projects.status.en-desarrollo': 'In development',
  'projects.status.academico': 'Academic',
  'projects.status.archivado': 'Archived',
  'projects.countLabel': 'projects',

  'resume.downloadPdf': 'Download resume (PDF)',
  'resume.summaryHeading': 'Professional summary',
  'resume.educationHeading': 'Education',
  'resume.experienceHeading': 'Experience & programs',
  'resume.skillsHeading': 'Technical skills',
  'resume.certificationsHeading': 'Certifications',
  'resume.languagesHeading': 'Languages',
  'resume.viewCredential': 'View credential',

  'contact.heading': 'Get in touch',
  'contact.subtitle':
    'Pick your preferred channel to reach out about internships, software projects or collaborations.',
  'contact.emailLabel': 'Email address',
  'contact.copyEmail': 'Copy email',
  'contact.copiedEmail': 'Email copied!',
  'contact.copyError': 'Could not copy automatically. Use the direct mail link instead.',
  'contact.sendEmail': 'Open in email app',
  'contact.linksHeading': 'Professional profiles',
  'contact.githubLabel': 'GitHub',
  'contact.linkedinLabel': 'LinkedIn',
  'contact.websiteLabel': 'Website',
  'contact.openExternal': 'Open link',

  'mobile.regionLabel': 'JuanjoOS mobile home',
  'mobile.backHome': 'Home',
  'mobile.backHomeAria': 'Back to home',
  'mobile.appsHeading': 'Explore',
  'mobile.dockLabel': 'Quick dock',
  'mobile.viewResume': 'View resume',
  'mobile.helpAria': 'Open help',
  'mobile.dateLabel': 'Current date',

  'assistant.disclaimer':
    'Responses are generated by AI from the official portfolio. For important matters, contact Juan directly.',
  'assistant.greetingTitle': 'Ask about Juan or this site',
  'assistant.greetingBody':
    'I can summarize projects, skills, education or how to navigate JuanjoOS. I can also give you a button to open a section.',
  'assistant.suggestion.projects': 'What projects has he built?',
  'assistant.suggestion.stack': 'What is his tech stack?',
  'assistant.suggestion.contact': 'How can I contact him?',
  'assistant.suggestion.site': 'How was this site built?',
  'assistant.inputLabel': 'Write your question',
  'assistant.inputPlaceholder': 'Ask about projects, skills or how to use the site…',
  'assistant.send': 'Send',
  'assistant.thinking': 'Writing response…',
  'assistant.open': 'Open',
  'assistant.retry': 'Retry',
  'assistant.errorTooLong':
    'Your message is too long (maximum 800 characters). Please shorten it and try again.',
  'assistant.errorGeneric':
    'Could not respond right now. You can retry, view the Resume, or go to Contact.',

  'recruiter.banner': 'Recruiter mode · Quick view',
  'recruiter.backToOs': 'Back to desktop',
  'recruiter.print': 'Print / Save PDF',
  'recruiter.downloadPdf': 'Download PDF',

  'terminal.subtitle':
    'Optional interactive console for technical visitors. Type help to see available commands.',
  'terminal.inputLabel': 'Terminal command',
  'terminal.placeholder': 'Type “help” and press Enter',
  'terminal.run': 'Run',
  'terminal.quickHeading': 'Quick commands',

  'achievements.heading': 'Exploration achievements',
  'achievements.subtitle': 'Unlock optional badges while exploring JuanjoOS features.',
  'achievements.xpLabel': 'Total XP',
  'achievements.unlocked': 'Unlocked',
  'achievements.locked': 'Locked',
  'achievements.toastPrefix': 'Achievement unlocked',

  'contact.formHeading': 'Send a direct message',
  'contact.formSubtitle': 'Your message goes straight to my inbox.',
  'contact.formName': 'Your name',
  'contact.formEmail': 'Your email',
  'contact.formMessage': 'Message',
  'contact.formSubmit': 'Send message',
  'contact.formSending': 'Sending…',
  'contact.formSuccess': 'Thank you! Your message has been sent.',
  'contact.formError': 'It could not be sent. Your message is still here: send it from your email.',
  'contact.formSendByEmail': 'Send from my email',

  'settings.accent.cyan': 'Cyan',
  'settings.accent.emerald': 'Emerald',
  'settings.accent.indigo': 'Indigo',
  'settings.accent.amber': 'Amber',
  'settings.accent.rose': 'Coral',

  'search.clear': 'Clear search',
  'help.filterLabel': 'Filter help questions',
  'projects.screenshot': 'screenshot',

  'assistant.errorRateLimited':
    'You have asked too many questions for now. Try again later, view the Resume, or go to Contact.',
  'contact.formRateLimited':
    'You have sent several messages in a row. Please try again in a few minutes.',
  'contact.formInvalid': 'Please check your name, email and message (at least 10 characters).',

  'notFound.title': 'Page not found',
  'notFound.body': 'This address does not exist or has changed. Go home or view the resume.',
  'notFound.home': 'Go home',

  'taskbar.langToggle': 'Switch language',
};
