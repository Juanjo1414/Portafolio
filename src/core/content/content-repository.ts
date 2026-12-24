/**
 * Contrato del repositorio de contenido del portafolio (`ContentRepository`).
 *
 * Siguiendo el principio de inversión de dependencias (DIP), el dominio y las
 * aplicaciones dependen de esta interfaz pequeña en lugar de leer archivos del
 * disco o JSON directamente. Así la UI y las pruebas pueden intercambiar el
 * origen real (`JsonContentRepository`) por un repositorio en memoria.
 */

import type {
  Certification,
  EducationEntry,
  ExperienceEntry,
  PortfolioContent,
  Profile,
  Project,
  SiteGuideEntry,
  SkillGroup,
} from './types';

/**
 * Contrato de solo lectura para obtener el contenido validado del portafolio.
 */
export interface ContentRepository {
  /** Devuelve todo el contenido validado del portafolio en una sola carga. */
  getAll(): PortfolioContent;
  /** Devuelve los datos del perfil personal y enlaces de contacto. */
  getProfile(): Profile;
  /** Devuelve todos los proyectos registrados. */
  getProjects(): Project[];
  /** Devuelve el historial de experiencia laboral, fellowships y voluntariado. */
  getExperience(): ExperienceEntry[];
  /** Devuelve la formación académica. */
  getEducation(): EducationEntry[];
  /** Devuelve los grupos de habilidades técnicas. */
  getSkills(): SkillGroup[];
  /** Devuelve certificaciones, cursos y reconocimientos. */
  getCertifications(): Certification[];
  /** Devuelve las preguntas frecuentes y guía de uso del sitio. */
  getSiteGuide(): SiteGuideEntry[];
}
