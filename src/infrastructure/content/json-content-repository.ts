/**
 * Implementación concreta de `ContentRepository` respaldada por archivos JSON.
 *
 * Lee los archivos de `content/*.json` desde disco (en el servidor o en scripts
 * de build), los valida con los esquemas Zod de `src/core/content/schemas.ts` y
 * memoriza el resultado para no repetir lecturas ni validaciones innecesarias.
 *
 * Si algún archivo contiene JSON mal formado o no cumple su esquema, lanza un
 * error descriptivo indicando exactamente el archivo y el campo afectado.
 */

import fs from 'node:fs';
import path from 'node:path';
import type { z } from 'zod';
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

/**
 * Error lanzado cuando un archivo de `content/` no existe, tiene JSON inválido
 * o incumple su esquema Zod.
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
 * Repositorio de contenido que lee y valida los archivos JSON del directorio `content/`.
 */
export class JsonContentRepository implements ContentRepository {
  private readonly contentDir: string;
  private cache: PortfolioContent | null = null;

  /**
   * Crea un repositorio apuntando a una carpeta de archivos JSON.
   *
   * @param contentDir  Ruta absoluta del directorio de contenido. Por defecto usa `<raíz>/content`.
   */
  constructor(contentDir: string = path.join(process.cwd(), 'content')) {
    this.contentDir = contentDir;
  }

  /**
   * Lee, analiza y valida un archivo JSON concreto con el esquema Zod indicado.
   *
   * @param fileName  Nombre del archivo dentro de `contentDir`.
   * @param schema    Esquema Zod que valida la estructura esperada.
   * @returns Los datos validados y tipados.
   */
  private readAndValidate<T>(fileName: string, schema: z.ZodType<T>): T {
    const filePath = path.join(this.contentDir, fileName);
    if (!fs.existsSync(filePath)) {
      throw new ContentValidationError(fileName, 'el archivo no existe.');
    }

    let rawJson: unknown;
    try {
      const rawText = fs.readFileSync(filePath, 'utf8');
      rawJson = JSON.parse(rawText);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'JSON inválido';
      throw new ContentValidationError(fileName, `no se pudo leer como JSON (${reason}).`);
    }

    const parsed = schema.safeParse(rawJson);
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

    const profile = this.readAndValidate('profile.json', ProfileSchema);
    const projects = this.readAndValidate('projects.json', ProjectsFileSchema).items;
    const experience = this.readAndValidate('experience.json', ExperienceFileSchema).items;
    const education = this.readAndValidate('education.json', EducationFileSchema).items;
    const skills = this.readAndValidate('skills.json', SkillsFileSchema).items;
    const certifications = this.readAndValidate(
      'certifications.json',
      CertificationsFileSchema,
    ).items;
    const siteGuide = this.readAndValidate('site-guide.json', SiteGuideFileSchema).items;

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
