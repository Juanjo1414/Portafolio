/**
 * Esquemas Zod del contenido del portafolio y del currículum.
 *
 * Define la estructura exacta de cada archivo dentro de `content/*.json`.
 * Todos los tipos TypeScript del dominio de contenido se infieren directamente
 * desde estos esquemas (en `types.ts`) para evitar duplicación y asegurar que
 * los datos validados en tiempo de ejecución coincidan siempre con los tipos.
 *
 * Lo usan `src/core/content/types.ts`, `src/infrastructure/content/json-content-repository.ts`,
 * `scripts/generate-schemas.ts` y `scripts/validate-content.ts`.
 */

import { z } from 'zod';

/**
 * Expresión regular para validar fechas año-mes (`AAAA-MM`) en el CV.
 */
const YEAR_MONTH_REGEX = /^\d{4}(?:-(0[1-9]|1[0-2]))?$/;

/**
 * Expresión regular para validar slugs URL-friendly (minúsculas, números y guiones).
 */
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Expresión regular para rutas públicas relativas dentro de `public/`.
 */
const PUBLIC_ASSET_PATH_REGEX = /^\/[a-zA-Z0-9._/-]+$/;

/**
 * Esquema para textos traducibles: español obligatorio, inglés opcional.
 * Cuando falta el texto en inglés, los selectores recurren automáticamente al español.
 */
export const LocalizedSchema = z.object({
  es: z.string().trim().min(1, 'El texto en español es obligatorio'),
  en: z.string().trim().min(1, 'El texto en inglés no puede estar vacío si se declara').optional(),
});

/**
 * Texto que puede ser igual en todos los idiomas (`"Docker"`) o traducirse
 * (`{ "es": "Consumo de APIs", "en": "API consumption" }`).
 */
export const LocalizableTextSchema = z.union([
  z.string().trim().min(1, 'El texto no puede estar vacío'),
  LocalizedSchema,
]);

/**
 * Esquema para fechas con granularidad mensual (`AAAA-MM`).
 */
export const YearMonthSchema = z
  .string()
  .regex(YEAR_MONTH_REGEX, 'Usa el formato AAAA-MM o AAAA (por ejemplo, 2026-03 o 2026)');

/**
 * Esquema para rutas de archivos estáticos alojados en `public/`.
 */
export const PublicAssetPathSchema = z
  .string()
  .regex(PUBLIC_ASSET_PATH_REGEX, 'La ruta debe empezar por "/" y apuntar a un archivo en public/');

/**
 * Esquema para configurar cómo se obtiene el PDF descargable del CV.
 * Permite generación automática desde `content/` o un archivo manual en `public/cv/`.
 */
export const CvPdfConfigSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('auto'),
  }),
  z.object({
    mode: z.literal('manual'),
    path: PublicAssetPathSchema,
  }),
]);

/**
 * Esquema de un área de enfoque profesional mostrada en "Sobre mí".
 */
export const FocusAreaSchema = z.object({
  id: z.string().regex(SLUG_REGEX, 'El identificador del área debe ser un slug válido'),
  title: LocalizedSchema,
  description: LocalizedSchema,
  stack: z.array(z.string().trim().min(1)).min(1, 'Cada área debe listar al menos una tecnología'),
});

/**
 * Esquema del perfil principal de Juan (`content/profile.json`).
 */
export const ProfileSchema = z.object({
  $schema: z.string().optional(),
  fullName: z.string().trim().min(1, 'El nombre completo es obligatorio'),
  shortName: z.string().trim().min(1, 'El nombre corto es obligatorio'),
  headline: LocalizedSchema,
  summary: LocalizedSchema,
  location: z.string().trim().min(1, 'La ubicación es obligatoria'),
  availability: z.object({
    open: z.boolean(),
    note: LocalizedSchema.optional(),
  }),
  photo: PublicAssetPathSchema,
  email: z.string().email('El correo electrónico debe tener un formato válido'),
  links: z.object({
    github: z.string().url('La URL de GitHub debe ser válida'),
    linkedin: z.string().url('La URL de LinkedIn debe ser válida'),
    website: z.string().url('La URL del sitio web debe ser válida').optional(),
  }),
  languages: z
    .array(
      z.object({
        name: LocalizedSchema,
        level: LocalizedSchema,
      }),
    )
    .min(1, 'Debe incluirse al menos un idioma'),
  /** Palabras clave que buscan los sistemas de selección; salen en el PDF de la hoja de vida. */
  specialties: z.array(LocalizableTextSchema).default([]),
  focusAreas: z.array(FocusAreaSchema).default([]),
  cvPdf: CvPdfConfigSchema.optional(),
});

/**
 * Verifica que una fecha de fin opcional no sea anterior a la fecha de inicio.
 *
 * @param startDate  Fecha inicial en formato `AAAA-MM`.
 * @param endDate    Fecha final opcional en formato `AAAA-MM`.
 * @returns `true` si el rango es coherente o si sigue en curso.
 */
export function isValidDateRange(startDate: string, endDate?: string): boolean {
  if (!endDate) return true;
  // Con fechas de distinta precisión (2026-05 y 2026) solo se compara la parte común.
  const precision = Math.min(startDate.length, endDate.length);
  return endDate.slice(0, precision) >= startDate.slice(0, precision);
}

/**
 * Esquema de un proyecto del portafolio.
 */
export const ProjectSchema = z
  .object({
    slug: z.string().regex(SLUG_REGEX, 'El slug solo puede contener minúsculas, números y guiones'),
    title: z.string().trim().min(1, 'El título del proyecto es obligatorio'),
    summary: LocalizedSchema,
    description: LocalizedSchema,
    role: LocalizedSchema,
    status: z.enum(['produccion', 'en-desarrollo', 'academico', 'archivado']),
    featured: z.boolean().default(false),
    order: z.number().int().min(0).default(100),
    stack: z.array(z.string().trim().min(1)).min(1, 'Indica al menos una tecnología'),
    highlights: z.array(LocalizedSchema).default([]),
    links: z
      .object({
        repo: z.string().url('La URL del repositorio debe ser válida').optional(),
        demo: z.string().url('La URL de la demo debe ser válida').optional(),
      })
      .default({}),
    cover: PublicAssetPathSchema,
    gallery: z.array(PublicAssetPathSchema).default([]),
    startDate: YearMonthSchema,
    endDate: YearMonthSchema.optional(),
  })
  .refine((project) => isValidDateRange(project.startDate, project.endDate), {
    message: 'La fecha de fin (endDate) no puede ser anterior a startDate',
    path: ['endDate'],
  });

/**
 * Esquema del archivo `content/projects.json` con validación de slugs únicos.
 */
export const ProjectsFileSchema = z
  .object({
    $schema: z.string().optional(),
    items: z.array(ProjectSchema),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>();
    data.items.forEach((project, index) => {
      if (seen.has(project.slug)) {
        ctx.addIssue({
          code: 'custom',
          message: `El slug "${project.slug}" está duplicado; cada proyecto debe tener un slug único`,
          path: ['items', index, 'slug'],
        });
      }
      seen.add(project.slug);
    });
  });

/**
 * Esquema de un registro de experiencia laboral, fellowship o voluntariado técnico.
 */
export const ExperienceSchema = z
  .object({
    id: z.string().regex(SLUG_REGEX, 'El identificador de experiencia debe ser un slug válido'),
    organization: z.string().trim().min(1, 'La organización o empresa es obligatoria'),
    role: LocalizedSchema,
    location: z.string().trim().min(1, 'La ubicación no puede estar vacía').optional(),
    type: z.enum(['laboral', 'fellowship', 'academica', 'voluntariado']).default('laboral'),
    startDate: YearMonthSchema,
    endDate: YearMonthSchema.optional(),
    summary: LocalizedSchema,
    highlights: z.array(LocalizedSchema).default([]),
    stack: z.array(z.string().trim().min(1)).default([]),
  })
  .refine((entry) => isValidDateRange(entry.startDate, entry.endDate), {
    message: 'La fecha de fin (endDate) no puede ser anterior a startDate',
    path: ['endDate'],
  });

/**
 * Esquema del archivo `content/experience.json`.
 */
export const ExperienceFileSchema = z.object({
  $schema: z.string().optional(),
  items: z.array(ExperienceSchema),
});

/**
 * Esquema de un registro de educación formal.
 */
export const EducationSchema = z
  .object({
    id: z.string().regex(SLUG_REGEX, 'El identificador de educación debe ser un slug válido'),
    institution: z.string().trim().min(1, 'La institución educativa es obligatoria'),
    degree: LocalizedSchema,
    location: z.string().trim().min(1, 'La ubicación es obligatoria'),
    startDate: YearMonthSchema,
    endDate: YearMonthSchema.optional(),
    status: LocalizedSchema.optional(),
    highlights: z.array(LocalizedSchema).default([]),
  })
  .refine((entry) => isValidDateRange(entry.startDate, entry.endDate), {
    message: 'La fecha de fin (endDate) no puede ser anterior a startDate',
    path: ['endDate'],
  });

/**
 * Esquema del archivo `content/education.json`.
 */
export const EducationFileSchema = z.object({
  $schema: z.string().optional(),
  items: z.array(EducationSchema),
});

/**
 * Esquema de un grupo de habilidades técnicas (por ejemplo, Cloud & DevOps o Datos e IA).
 */
export const SkillGroupSchema = z.object({
  id: z.string().regex(SLUG_REGEX, 'El identificador del grupo debe ser un slug válido'),
  name: LocalizedSchema,
  description: LocalizedSchema.optional(),
  order: z.number().int().min(0).default(100),
  items: z
    .array(
      z.object({
        name: LocalizableTextSchema,
        level: z.enum(['avanzado', 'intermedio', 'base']).default('intermedio'),
        featured: z.boolean().default(false),
      }),
    )
    .min(1, 'Cada grupo de habilidades debe contener al menos un elemento'),
});

/**
 * Esquema del archivo `content/skills.json`.
 */
export const SkillsFileSchema = z.object({
  $schema: z.string().optional(),
  items: z.array(SkillGroupSchema),
});

/**
 * Esquema de una certificación, beca o reconocimiento académico.
 */
export const CertificationSchema = z.object({
  id: z.string().regex(SLUG_REGEX, 'El identificador de certificación debe ser un slug válido'),
  title: LocalizableTextSchema,
  issuer: LocalizableTextSchema,
  date: YearMonthSchema.optional(),
  credentialUrl: z.string().url('La URL de la credencial debe ser válida').optional(),
  category: z
    .enum(['ia', 'desarrollo', 'nube-devops', 'idiomas', 'reconocimiento'])
    .default('desarrollo'),
  summary: LocalizedSchema.optional(),
});

/**
 * Esquema del archivo `content/certifications.json`.
 */
export const CertificationsFileSchema = z.object({
  $schema: z.string().optional(),
  items: z.array(CertificationSchema),
});

/**
 * Esquema de una pregunta frecuente o guía de uso del sitio (`content/site-guide.json`).
 * Alimenta tanto la app Ayuda como el conocimiento del asistente IA.
 */
export const SiteGuideEntrySchema = z.object({
  id: z.string().regex(SLUG_REGEX, 'El identificador de guía debe ser un slug válido'),
  category: z.enum(['navegacion', 'cv', 'proyectos', 'asistente', 'accesibilidad']),
  question: LocalizedSchema,
  answer: LocalizedSchema,
});

/**
 * Esquema del archivo `content/site-guide.json`.
 */
export const SiteGuideFileSchema = z.object({
  $schema: z.string().optional(),
  items: z.array(SiteGuideEntrySchema).min(1, 'Debe haber al menos una entrada de guía del sitio'),
});

/**
 * Esquema completo del contenido agregado del portafolio.
 */
export const PortfolioContentSchema = z.object({
  profile: ProfileSchema,
  projects: z.array(ProjectSchema),
  experience: z.array(ExperienceSchema),
  education: z.array(EducationSchema),
  skills: z.array(SkillGroupSchema),
  certifications: z.array(CertificationSchema),
  siteGuide: z.array(SiteGuideEntrySchema),
});
