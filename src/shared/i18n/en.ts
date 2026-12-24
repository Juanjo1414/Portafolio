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
  'desktop.placeholderBadge': 'In progress · Next phase',
  'desktop.placeholderHint':
    'This app is already wired into the lazy-loaded window manager. Its full view will be built in the next phase.',

  'about.available': 'Available',
  'about.unavailable': 'Currently busy',
  'about.focusHeading': 'Focus areas',
  'about.languagesHeading': 'Languages',
  'about.ctaProjects': 'View projects',
  'about.ctaResume': 'View resume',
  'about.ctaContact': 'Contact',

  'projects.searchLabel': 'Search projects',
  'projects.searchPlaceholder': 'Search by name, description or technology…',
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
};
