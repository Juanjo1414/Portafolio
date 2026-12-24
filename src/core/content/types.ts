/**
 * Tipos TypeScript del dominio de contenido inferidos directamente desde Zod.
 *
 * Siguiendo la regla de `AGENTS.md` (sección 6), nunca se duplican interfaces
 * manualmente para los datos de `content/`: todos estos alias salen de
 * `z.infer<typeof ...>` sobre los esquemas definidos en `schemas.ts`.
 */

import type { z } from 'zod';
import type {
  CertificationSchema,
  CvPdfConfigSchema,
  EducationSchema,
  ExperienceSchema,
  FocusAreaSchema,
  LocalizedSchema,
  PortfolioContentSchema,
  ProfileSchema,
  ProjectSchema,
  SiteGuideEntrySchema,
  SkillGroupSchema,
} from './schemas';

/** Idiomas soportados por el contenido del portafolio. */
export type Locale = 'es' | 'en';

/** Cadena traducible con español obligatorio e inglés opcional. */
export type LocalizedText = z.infer<typeof LocalizedSchema>;

/** Configuración del modo de generación o entrega del PDF del CV. */
export type CvPdfConfig = z.infer<typeof CvPdfConfigSchema>;

/** Área de enfoque profesional del perfil. */
export type FocusArea = z.infer<typeof FocusAreaSchema>;

/** Perfil personal y profesional principal. */
export type Profile = z.infer<typeof ProfileSchema>;

/** Proyecto del portafolio validado. */
export type Project = z.infer<typeof ProjectSchema>;

/** Registro de experiencia laboral, fellowship o académica. */
export type ExperienceEntry = z.infer<typeof ExperienceSchema>;

/** Registro de formación académica. */
export type EducationEntry = z.infer<typeof EducationSchema>;

/** Grupo categorizado de habilidades técnicas. */
export type SkillGroup = z.infer<typeof SkillGroupSchema>;

/** Certificación, curso o reconocimiento. */
export type Certification = z.infer<typeof CertificationSchema>;

/** Entrada de ayuda y guía de uso del sitio. */
export type SiteGuideEntry = z.infer<typeof SiteGuideEntrySchema>;

/** Conjunto completo de todo el contenido del portafolio. */
export type PortfolioContent = z.infer<typeof PortfolioContentSchema>;
