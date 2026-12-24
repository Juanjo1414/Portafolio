/**
 * Factories deterministas de datos de prueba para el dominio de contenido.
 *
 * Siguiendo `AGENTS.md` (sección 8), ninguna prueba unitaria ni de componente
 * debe depender del CV real de `content/`, ya que cambia con el tiempo.
 * Estas funciones generan objetos válidos según los esquemas Zod y aceptan
 * sobreescrituras parciales (`overrides`) para probar cada caso borde.
 */

import type { ContentRepository } from '@/core/content/content-repository';
import type {
  Certification,
  EducationEntry,
  ExperienceEntry,
  PortfolioContent,
  Profile,
  Project,
  SiteGuideEntry,
  SkillGroup,
} from '@/core/content/types';

/**
 * Crea un perfil válido de prueba con posibilidad de sobreescribir campos.
 *
 * @param overrides  Campos específicos a reemplazar en el perfil base.
 * @returns Un objeto `Profile` determinista válido.
 */
export function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    fullName: 'Ada Lovelace',
    shortName: 'Ada',
    headline: {
      es: 'Ingeniera de Software · Datos, Nube e IA',
      en: 'Software Engineer · Data, Cloud & AI',
    },
    summary: {
      es: 'Perfil sintético para pruebas unitarias y de componentes sin acoplarse al CV real.',
      en: 'Synthetic profile for deterministic unit and component tests.',
    },
    location: 'Medellín, Colombia',
    availability: {
      open: true,
      note: { es: 'Disponible para pruebas' },
    },
    photo: '/images/profile.webp',
    email: 'ada@example.com',
    links: {
      github: 'https://github.com/example',
      linkedin: 'https://www.linkedin.com/in/example',
    },
    languages: [
      { name: { es: 'Español', en: 'Spanish' }, level: { es: 'Nativo', en: 'Native' } },
      { name: { es: 'Inglés', en: 'English' }, level: { es: 'C1' } },
    ],
    specialties: [{ es: 'Pruebas de software', en: 'Software testing' }, 'SQL'],
    focusAreas: [
      {
        id: 'software',
        title: { es: 'Software & APIs' },
        description: { es: 'Sistemas distribuidos y aplicaciones web accesibles.' },
        stack: ['TypeScript', 'Next.js', 'Node.js'],
      },
    ],
    cvPdf: { mode: 'auto' },
    ...overrides,
  };
}

/**
 * Crea un proyecto válido de prueba.
 *
 * @param overrides  Campos a personalizar para el escenario de prueba.
 * @returns Un objeto `Project` válido.
 */
export function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    slug: 'proyecto-prueba',
    title: 'Proyecto de Prueba',
    summary: { es: 'Resumen de una línea del proyecto de prueba.' },
    description: { es: 'Descripción completa pensada para probar la vista de detalle.' },
    role: { es: 'Desarrolladora Principal' },
    status: 'produccion',
    featured: true,
    order: 1,
    stack: ['TypeScript', 'React', 'Docker'],
    highlights: [{ es: 'Cobertura superior al 90 % y despliegue automatizado.' }],
    links: {
      repo: 'https://github.com/example/proyecto-prueba',
      demo: 'https://example.com/demo',
    },
    cover: '/projects/juanjo-os/cover.svg',
    gallery: [],
    startDate: '2025-01',
    ...overrides,
  };
}

/**
 * Crea una entrada válida de experiencia para pruebas.
 *
 * @param overrides  Campos a reemplazar.
 * @returns Un objeto `ExperienceEntry` válido.
 */
export function makeExperience(overrides: Partial<ExperienceEntry> = {}): ExperienceEntry {
  return {
    id: 'experiencia-prueba',
    organization: 'Acme Tech',
    role: { es: 'Ingeniera de Software' },
    location: 'Remoto',
    type: 'laboral',
    startDate: '2025-02',
    summary: { es: 'Desarrollo de servicios backend y pipelines CI/CD.' },
    highlights: [{ es: 'Reducción del tiempo de despliegue en 40 %.' }],
    stack: ['TypeScript', 'GitHub Actions'],
    ...overrides,
  };
}

/**
 * Crea una entrada válida de formación académica para pruebas.
 *
 * @param overrides  Campos a reemplazar.
 * @returns Un objeto `EducationEntry` válido.
 */
export function makeEducation(overrides: Partial<EducationEntry> = {}): EducationEntry {
  return {
    id: 'educacion-prueba',
    institution: 'Universidad Ejemplo',
    degree: { es: 'Ingeniería de Sistemas y Computación' },
    location: 'Medellín, Colombia',
    startDate: '2023-01',
    status: { es: 'En curso · 7.º semestre' },
    highlights: [{ es: 'Beca de excelencia tecnológica.' }],
    ...overrides,
  };
}

/**
 * Crea un grupo válido de habilidades técnicas para pruebas.
 *
 * @param overrides  Campos a reemplazar.
 * @returns Un objeto `SkillGroup` válido.
 */
export function makeSkillGroup(overrides: Partial<SkillGroup> = {}): SkillGroup {
  return {
    id: 'grupo-prueba',
    name: { es: 'Programación y Nube' },
    description: { es: 'Tecnologías principales de prueba.' },
    order: 1,
    items: [
      { name: 'TypeScript', level: 'avanzado', featured: true },
      { name: 'Docker', level: 'intermedio', featured: true },
    ],
    ...overrides,
  };
}

/**
 * Crea una certificación válida para pruebas.
 *
 * @param overrides  Campos a reemplazar.
 * @returns Un objeto `Certification` válido.
 */
export function makeCertification(overrides: Partial<Certification> = {}): Certification {
  return {
    id: 'certificacion-prueba',
    title: 'Cloud & AI Engineering',
    issuer: 'Instituto de Prueba',
    date: '2025-08',
    category: 'ia',
    summary: { es: 'Certificación sintética para pruebas.' },
    ...overrides,
  };
}

/**
 * Crea una entrada de guía del sitio / preguntas frecuentes para pruebas.
 *
 * @param overrides  Campos a reemplazar.
 * @returns Un objeto `SiteGuideEntry` válido.
 */
export function makeSiteGuideEntry(overrides: Partial<SiteGuideEntry> = {}): SiteGuideEntry {
  return {
    id: 'guia-prueba',
    category: 'navegacion',
    question: { es: '¿Cómo abro una aplicación?' },
    answer: { es: 'Haz un solo clic sobre su ícono en el escritorio.' },
    ...overrides,
  };
}

/**
 * Crea un paquete completo de contenido válido (`PortfolioContent`) para pruebas.
 *
 * @param overrides  Secciones concretas a sobreescribir.
 * @returns Un objeto `PortfolioContent` listo para inyectar en componentes o servicios.
 */
export function makePortfolioContent(overrides: Partial<PortfolioContent> = {}): PortfolioContent {
  return {
    profile: makeProfile(),
    projects: [
      makeProject({ slug: 'proyecto-alfa', title: 'Proyecto Alfa', featured: true, order: 1 }),
      makeProject({
        slug: 'proyecto-beta',
        title: 'Proyecto Beta',
        featured: false,
        order: 2,
        stack: ['Python', 'PostgreSQL'],
      }),
    ],
    experience: [makeExperience()],
    education: [makeEducation()],
    skills: [makeSkillGroup()],
    certifications: [makeCertification()],
    siteGuide: [makeSiteGuideEntry()],
    ...overrides,
  };
}

/**
 * Construye una implementación en memoria de `ContentRepository` para pruebas.
 *
 * @param content  Contenido sintético opcional; si se omite usa `makePortfolioContent()`.
 * @returns Un `ContentRepository` determinista sin acceso al sistema de archivos.
 */
export function makeFakeContentRepository(
  content: PortfolioContent = makePortfolioContent(),
): ContentRepository {
  return {
    getAll: () => content,
    getProfile: () => content.profile,
    getProjects: () => content.projects,
    getExperience: () => content.experience,
    getEducation: () => content.education,
    getSkills: () => content.skills,
    getCertifications: () => content.certifications,
    getSiteGuide: () => content.siteGuide,
  };
}
