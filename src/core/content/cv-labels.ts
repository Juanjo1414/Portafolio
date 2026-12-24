/**
 * Títulos de las secciones de la hoja de vida en cada idioma.
 *
 * Los comparten la página `/cv` y el generador del PDF para que ambas versiones
 * digan lo mismo.
 */

/** Títulos y enlaces de la hoja de vida por idioma. */
export const CV_LABELS = {
  es: {
    summary: 'Perfil profesional',
    specialties: 'Áreas de especialización',
    experience: 'Experiencia y programas',
    education: 'Formación académica',
    projects: 'Proyectos destacados',
    skills: 'Habilidades técnicas',
    certifications: 'Certificaciones',
    languages: 'Idiomas',
    stack: 'Tecnologías',
    repo: 'Código',
    demo: 'Demo',
    credential: 'Ver credencial',
  },
  en: {
    summary: 'Professional summary',
    specialties: 'Areas of expertise',
    experience: 'Experience & programs',
    education: 'Education',
    projects: 'Featured projects',
    skills: 'Technical skills',
    certifications: 'Certifications',
    languages: 'Languages',
    stack: 'Technologies',
    repo: 'Code',
    demo: 'Demo',
    credential: 'Credential',
  },
} as const;
