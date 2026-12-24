/**
 * Selectores puros sobre el contenido del portafolio.
 *
 * Centralizan el ordenamiento, filtrado y resolución de idioma sin mutar nunca
 * los arreglos de entrada. Todas las apps, el buscador, `/cv` y la base de
 * conocimiento del asistente consumen estos selectores para garantizar reglas
 * consistentes en todo JuanjoOS.
 */

import type {
  EducationEntry,
  ExperienceEntry,
  Locale,
  LocalizedText,
  Profile,
  Project,
  SiteGuideEntry,
  SkillGroup,
} from './types';

/** Ruta pública del PDF generado automáticamente en español. */
export const DEFAULT_CV_PDF_ES = '/cv/juan-jose-jaramillo-cv-es.pdf';

/** Ruta pública del PDF generado automáticamente en inglés. */
export const DEFAULT_CV_PDF_EN = '/cv/juan-jose-jaramillo-cv-en.pdf';

/**
 * Resuelve la ruta pública del archivo PDF de la hoja de vida según la configuración
 * del perfil (`auto` o `manual`) y el idioma activo.
 *
 * @param profile  Perfil validado del portafolio.
 * @param locale   Idioma activo (`es` o `en`).
 * @returns Ruta pública lista para usar en enlaces de descarga.
 */
export function getCvPdfPath(profile: Profile, locale: Locale = 'es'): string {
  if (profile.cvPdf?.mode === 'manual') {
    return profile.cvPdf.path;
  }
  return locale === 'en' ? DEFAULT_CV_PDF_EN : DEFAULT_CV_PDF_ES;
}

/**
 * Resuelve un texto traducible para el idioma solicitado.
 *
 * Si el visitante eligió inglés (`en`) pero ese campo todavía no tiene
 * traducción, se devuelve automáticamente la versión en español (`es`) para
 * evitar textos vacíos en la interfaz.
 *
 * @param value   Texto traducible, o texto simple si es igual en todos los idiomas.
 * @param locale  Idioma objetivo (`es` o `en`).
 * @returns El texto listo para mostrar al usuario.
 */
export function resolveLocalized(value: LocalizedText | string, locale: Locale = 'es'): string {
  if (typeof value === 'string') {
    return value;
  }
  if (locale === 'en' && value.en) {
    return value.en;
  }
  return value.es;
}

/**
 * Ordena los proyectos colocando primero los destacados, luego por `order`
 * ascendente y finalmente por fecha de inicio más reciente.
 *
 * @param projects  Lista original de proyectos (no se muta).
 * @returns Una nueva lista ordenada lista para mostrar en galerías y CV.
 */
export function getSortedProjects(projects: readonly Project[]): Project[] {
  return [...projects].sort((a, b) => {
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    return b.startDate.localeCompare(a.startDate);
  });
}

/**
 * Obtiene únicamente los proyectos marcados como destacados, en orden editorial.
 *
 * @param projects  Lista completa de proyectos.
 * @param limit     Número máximo opcional de proyectos a devolver.
 * @returns Subconjunto ordenado de proyectos destacados.
 */
export function getFeaturedProjects(projects: readonly Project[], limit?: number): Project[] {
  const featured = getSortedProjects(projects).filter((project) => project.featured);
  return typeof limit === 'number' ? featured.slice(0, Math.max(0, limit)) : featured;
}

/**
 * Busca un proyecto exacto por su identificador de URL (`slug`).
 *
 * @param projects  Lista completa de proyectos.
 * @param slug      Identificador del proyecto (por ejemplo, `"mi-proyecto"`).
 * @returns El proyecto encontrado o `undefined` si no existe.
 */
export function getProjectBySlug(projects: readonly Project[], slug: string): Project | undefined {
  const normalized = slug.trim().toLowerCase();
  return projects.find((project) => project.slug === normalized);
}

/**
 * Filtra los proyectos que utilizan una tecnología concreta (sin distinguir mayúsculas).
 *
 * @param projects    Lista completa de proyectos.
 * @param technology  Nombre de la tecnología a buscar (por ejemplo, `"Next.js"`).
 * @returns Lista ordenada de proyectos que incluyen esa tecnología en su stack.
 */
export function getProjectsByTech(projects: readonly Project[], technology: string): Project[] {
  const target = technology.trim().toLowerCase();
  if (!target) {
    return getSortedProjects(projects);
  }
  return getSortedProjects(projects).filter((project) =>
    project.stack.some((item) => item.toLowerCase() === target),
  );
}

/**
 * Extrae el catálogo único y ordenado alfabéticamente de tecnologías presentes en los proyectos.
 *
 * @param projects  Lista completa de proyectos.
 * @returns Arreglo de nombres de tecnologías sin duplicados (preservando la primera grafía).
 */
export function getAllProjectTechnologies(projects: readonly Project[]): string[] {
  const canonical = new Map<string, string>();
  for (const project of projects) {
    for (const tech of project.stack) {
      const key = tech.toLowerCase();
      if (!canonical.has(key)) {
        canonical.set(key, tech);
      }
    }
  }
  return Array.from(canonical.values()).sort((a, b) => a.localeCompare(b, 'es'));
}

/**
 * Ordena los grupos de habilidades según su propiedad `order` ascendente.
 *
 * @param groups  Grupos de habilidades tal como vienen de `content/skills.json`.
 * @returns Nueva lista ordenada de grupos.
 */
export function getSkillsByGroup(groups: readonly SkillGroup[]): SkillGroup[] {
  return [...groups].sort((a, b) => a.order - b.order);
}

/**
 * Ordena registros cronológicos poniendo primero los que siguen en curso
 * (sin `endDate`) y luego los más recientes según su fecha de inicio.
 *
 * @param entries  Lista de registros con `startDate` y `endDate` opcional.
 * @returns Nueva lista ordenada de más reciente a más antigua.
 */
function sortChronological<T extends { startDate: string; endDate?: string }>(
  entries: readonly T[],
): T[] {
  return [...entries].sort((a, b) => {
    const aCurrent = a.endDate === undefined;
    const bCurrent = b.endDate === undefined;
    if (aCurrent !== bCurrent) {
      return aCurrent ? -1 : 1;
    }
    return b.startDate.localeCompare(a.startDate);
  });
}

/**
 * Devuelve la experiencia ordenada cronológicamente (en curso y más reciente primero).
 *
 * @param entries  Lista de experiencias del CV.
 * @returns Nueva lista ordenada.
 */
export function getSortedExperience(entries: readonly ExperienceEntry[]): ExperienceEntry[] {
  return sortChronological(entries);
}

/**
 * Devuelve la educación ordenada cronológicamente (en curso y más reciente primero).
 *
 * @param entries  Lista de estudios del CV.
 * @returns Nueva lista ordenada.
 */
export function getSortedEducation(entries: readonly EducationEntry[]): EducationEntry[] {
  return sortChronological(entries);
}

/**
 * Filtra las entradas de la guía del sitio por categoría opcional.
 *
 * @param entries   Entradas de `content/site-guide.json`.
 * @param category  Categoría opcional para acotar resultados.
 * @returns Lista filtrada (o completa si no se especifica categoría).
 */
export function getSiteGuideByCategory(
  entries: readonly SiteGuideEntry[],
  category?: SiteGuideEntry['category'],
): SiteGuideEntry[] {
  if (!category) {
    return [...entries];
  }
  return entries.filter((entry) => entry.category === category);
}
