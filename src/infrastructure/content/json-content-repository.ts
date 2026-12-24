/**
 * Implementación concreta de `ContentRepository` respaldada por archivos JSON.
 *
 * Los archivos de `content/*.json` se importan, así que viajan dentro del build:
 * en Cloudflare Workers no hay disco del cual leerlos. Se validan con los
 * esquemas Zod de `src/core/content/schemas.ts` y el resultado se memoriza.
 *
 * Si algún archivo no cumple su esquema, lanza un error que indica el archivo y
 * el campo afectado.
 */

import type { z } from 'zod';
import certifications from '@content/certifications.json';
import education from '@content/education.json';
import experience from '@content/experience.json';
import profile from '@content/profile.json';
import projects from '@content/projects.json';
import siteGuide from '@content/site-guide.json';
import skills from '@content/skills.json';
import type { ContentRepository } from '@/core/content/content-repository';
import {
  CertificationsFileSchema,
  EducationFileSchema,
  ExperienceFileSchema,
  ProfileSchema,
  ProjectsFileSchema,
  SiteGuideFileSchema,
  SkillsFileSchema,
} from '@/core/content/schemas';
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

/** Contenido sin validar, indexado por nombre de archivo. */
export type RawContentFiles = Readonly<Record<string, unknown>>;

const BUNDLED_FILES: RawContentFiles = {
  'profile.json': profile,
  'projects.json': projects,
  'experience.json': experience,
  'education.json': education,
  'skills.json': skills,
  'certifications.json': certifications,
  'site-guide.json': siteGuide,
};

/**
 * Error lanzado cuando un archivo de `content/` falta o incumple su esquema Zod.
 */
export class ContentValidationError extends Error {
  /** Nombre del archivo JSON que falló la validación. */
  public readonly fileName: string;

  /**
   * Crea un error de validación de contenido con contexto claro para el autor.
   *
   * @param fileName  Archivo relativo dentro de `content/` (por ejemplo, `projects.json`).
   * @param details   Descripción puntual de los campos inválidos.
   */
  constructor(fileName: string, details: string) {
    super(`Error en content/${fileName}: ${details}`);
    this.name = 'ContentValidationError';
    this.fileName = fileName;
  }
}

/**
 * Repositorio de contenido que valida los archivos JSON de `content/`.
 */
export class JsonContentRepository implements ContentRepository {
  private cache: PortfolioContent | null = null;

  /**
   * Crea un repositorio sobre un conjunto de archivos JSON ya cargados.
   *
   * @param files  Contenido por nombre de archivo. Por defecto, el de `content/`.
   */
  constructor(private readonly files: RawContentFiles = BUNDLED_FILES) {}

  /**
   * Valida un archivo JSON concreto con el esquema Zod indicado.
   *
   * @param fileName  Nombre del archivo dentro de `content/`.
   * @param schema    Esquema Zod que valida la estructura esperada.
   * @returns Los datos validados y tipados.
   */
  private validate<T>(fileName: string, schema: z.ZodType<T>): T {
    if (!(fileName in this.files)) {
      throw new ContentValidationError(fileName, 'el archivo no existe.');
    }

    const parsed = schema.safeParse(this.files[fileName]);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((issue) => {
          const fieldPath = issue.path.length > 0 ? issue.path.join('.') : '(raíz)';
          return `[${fieldPath}] ${issue.message}`;
        })
        .join('; ');
      throw new ContentValidationError(fileName, issues);
    }

    return parsed.data;
  }

  /**
   * Carga y valida todos los archivos de contenido una sola vez y los guarda en caché.
   *
   * @returns El objeto completo `PortfolioContent` validado.
   */
  public getAll(): PortfolioContent {
    if (this.cache) {
      return this.cache;
    }

    const profile = this.validate('profile.json', ProfileSchema);
    const projects = this.validate('projects.json', ProjectsFileSchema).items;
    const experience = this.validate('experience.json', ExperienceFileSchema).items;
    const education = this.validate('education.json', EducationFileSchema).items;
    const skills = this.validate('skills.json', SkillsFileSchema).items;
    const certifications = this.validate('certifications.json', CertificationsFileSchema).items;
    const siteGuide = this.validate('site-guide.json', SiteGuideFileSchema).items;

    this.cache = {
      profile,
      projects,
      experience,
      education,
      skills,
      certifications,
      siteGuide,
    };

    return this.cache;
  }

  /** Devuelve el perfil validado. */
  public getProfile(): Profile {
    return this.getAll().profile;
  }

  /** Devuelve la lista de proyectos validados. */
  public getProjects(): Project[] {
    return this.getAll().projects;
  }

  /** Devuelve la lista de experiencias validadas. */
  public getExperience(): ExperienceEntry[] {
    return this.getAll().experience;
  }

  /** Devuelve la lista de estudios validados. */
  public getEducation(): EducationEntry[] {
    return this.getAll().education;
  }

  /** Devuelve los grupos de habilidades validados. */
  public getSkills(): SkillGroup[] {
    return this.getAll().skills;
  }

  /** Devuelve las certificaciones validadas. */
  public getCertifications(): Certification[] {
    return this.getAll().certifications;
  }

  /** Devuelve las preguntas frecuentes y guía del sitio validadas. */
  public getSiteGuide(): SiteGuideEntry[] {
    return this.getAll().siteGuide;
  }
}

/** Repositorio compartido por el servidor: valida el contenido una sola vez por proceso. */
export const contentRepository = new JsonContentRepository();
