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
    experience: 'Experiencia y programas',
    education: 'Formación académica',
    projects: 'Proyectos destacados',
    skills: 'Habilidades técnicas',
    certifications: 'Certificaciones',
    languages: 'Idiomas',
    repo: 'Código',
    demo: 'Demo',
    credential: 'Ver credencial',
  },
  en: {
    summary: 'Professional summary',
    experience: 'Experience & programs',
    education: 'Education',
    projects: 'Featured projects',
    skills: 'Technical skills',
    certifications: 'Certifications',
    languages: 'Languages',
    repo: 'Code',
    demo: 'Demo',
    credential: 'Credential',
  },
} as const;
