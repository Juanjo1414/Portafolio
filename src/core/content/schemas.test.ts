/**
 * Pruebas unitarias de los esquemas Zod del dominio de contenido.
 *
 * Garantizan que los datos bien formados pasen la validación con sus valores
 * por defecto y que los errores comunes (fechas incoherentes, slugs duplicados,
 * correos o URLs inválidas, rutas fuera de `public/`) fallen con mensajes claros.
 */

import { describe, expect, it } from 'vitest';
import {
  CertificationSchema,
  EducationSchema,
  ExperienceSchema,
  isValidDateRange,
  LocalizedSchema,
  ProfileSchema,
  ProjectSchema,
  ProjectsFileSchema,
  SiteGuideFileSchema,
  SkillGroupSchema,
} from './schemas';

describe('esquemas de contenido (Zod)', () => {
  describe('LocalizedSchema', () => {
    it('acepta texto solo en español y también con traducción al inglés', () => {
      expect(LocalizedSchema.parse({ es: 'Hola' })).toEqual({ es: 'Hola' });
      expect(LocalizedSchema.parse({ es: 'Hola', en: 'Hello' })).toEqual({
        es: 'Hola',
        en: 'Hello',
      });
    });

    it('rechaza textos vacíos o solo con espacios en español', () => {
      const result = LocalizedSchema.safeParse({ es: '   ' });
      expect(result.success).toBe(false);
    });
  });

  describe('isValidDateRange', () => {
    it('permite rangos en curso (sin endDate) y fechas ordenadas', () => {
      expect(isValidDateRange('2025-01')).toBe(true);
      expect(isValidDateRange('2025-01', '2025-01')).toBe(true);
      expect(isValidDateRange('2025-01', '2026-06')).toBe(true);
    });

    it('rechaza rangos donde la fecha de fin es anterior a la de inicio', () => {
      expect(isValidDateRange('2026-05', '2025-12')).toBe(false);
    });
  });

  describe('ProfileSchema', () => {
    const validProfile = {
      fullName: 'Juan José Jaramillo Mora',
      shortName: 'Juanjo',
      headline: { es: 'Ingeniería de Sistemas · Datos, DevOps, Nube e IA' },
      summary: { es: 'Estudiante de 7.º semestre enfocado en software, nube e IA.' },
      location: 'Medellín, Colombia',
      availability: { open: true, note: { es: 'Disponible para prácticas y proyectos' } },
      photo: '/images/profile.svg',
      email: 'juan@example.com',
      links: {
        github: 'https://github.com/Juanjo1414',
        linkedin: 'https://www.linkedin.com/in/juanjo-example',
      },
      languages: [{ name: { es: 'Español' }, level: { es: 'Nativo' } }],
    };

    it('valida un perfil correcto y rellena valores por defecto', () => {
      const parsed = ProfileSchema.parse(validProfile);
      expect(parsed.focusAreas).toEqual([]);
      expect(parsed.fullName).toBe('Juan José Jaramillo Mora');
    });

    it('acepta configuración manual del PDF del CV', () => {
      const parsed = ProfileSchema.parse({
        ...validProfile,
        cvPdf: { mode: 'manual', path: '/cv/personalizado.pdf' },
      });
      expect(parsed.cvPdf).toEqual({ mode: 'manual', path: '/cv/personalizado.pdf' });
    });

    it('rechaza un correo inválido o una ruta de foto sin barra inicial', () => {
      expect(ProfileSchema.safeParse({ ...validProfile, email: 'no-es-correo' }).success).toBe(
        false,
      );
      expect(ProfileSchema.safeParse({ ...validProfile, photo: 'images/foto.png' }).success).toBe(
        false,
      );
    });
  });

  describe('ProjectSchema y ProjectsFileSchema', () => {
    const baseProject = {
      slug: 'proyecto-demo',
      title: 'Proyecto Demo',
      summary: { es: 'Resumen corto' },
      description: { es: 'Descripción detallada del proyecto.' },
      role: { es: 'Desarrollador Full Stack' },
      status: 'produccion' as const,
      stack: ['TypeScript', 'Next.js'],
      cover: '/projects/proyecto-demo/cover.svg',
      startDate: '2025-03',
    };

    it('valida un proyecto con valores por defecto de featured, order, highlights y links', () => {
      const parsed = ProjectSchema.parse(baseProject);
      expect(parsed.featured).toBe(false);
      expect(parsed.order).toBe(100);
      expect(parsed.highlights).toEqual([]);
      expect(parsed.links).toEqual({});
    });

    it('rechaza slugs con mayúsculas o espacios', () => {
      expect(ProjectSchema.safeParse({ ...baseProject, slug: 'Proyecto Demo' }).success).toBe(
        false,
      );
    });

    it('rechaza fechas en formato incorrecto o cuando endDate < startDate', () => {
      expect(ProjectSchema.safeParse({ ...baseProject, startDate: '2025-13' }).success).toBe(false);
      expect(
        ProjectSchema.safeParse({ ...baseProject, startDate: '2026-05', endDate: '2026-01' })
          .success,
      ).toBe(false);
    });

    it('rechaza archivos de proyectos que contengan slugs duplicados', () => {
      const result = ProjectsFileSchema.safeParse({
        items: [baseProject, { ...baseProject, title: 'Duplicado' }],
      });
      expect(result.success).toBe(false);
    });
  });

  describe('ExperienceSchema, EducationSchema, SkillGroupSchema, CertificationSchema y SiteGuide', () => {
    it('valida experiencia y rechaza endDate anterior a startDate', () => {
      const valid = ExperienceSchema.safeParse({
        id: 'makers-fellowship',
        organization: 'Makers Fellowship',
        role: { es: 'Fellow de IA Aplicada' },
        location: 'Remoto',
        type: 'fellowship',
        startDate: '2025-06',
        endDate: '2025-11',
        summary: { es: 'Construcción de agentes y productos de IA.' },
      });
      expect(valid.success).toBe(true);

      const invalid = ExperienceSchema.safeParse({
        id: 'makers-fellowship',
        organization: 'Makers Fellowship',
        role: { es: 'Fellow' },
        location: 'Remoto',
        startDate: '2025-06',
        endDate: '2025-01',
        summary: { es: 'Rango inválido' },
      });
      expect(invalid.success).toBe(false);
    });

    it('valida educación y rechaza fechas invertidas', () => {
      expect(
        EducationSchema.safeParse({
          id: 'eia-sistemas',
          institution: 'Universidad EIA',
          degree: { es: 'Ingeniería de Sistemas y Computación' },
          location: 'Medellín, Colombia',
          startDate: '2023-01',
        }).success,
      ).toBe(true);

      expect(
        EducationSchema.safeParse({
          id: 'eia-sistemas',
          institution: 'Universidad EIA',
          degree: { es: 'Ingeniería' },
          location: 'Medellín',
          startDate: '2025-01',
          endDate: '2024-01',
        }).success,
      ).toBe(false);
    });

    it('exige al menos una habilidad por grupo en SkillGroupSchema', () => {
      expect(
        SkillGroupSchema.safeParse({
          id: 'devops',
          name: { es: 'DevOps y Nube' },
          items: [{ name: 'Docker', level: 'intermedio', featured: true }],
        }).success,
      ).toBe(true);

      expect(
        SkillGroupSchema.safeParse({
          id: 'devops',
          name: { es: 'DevOps y Nube' },
          items: [],
        }).success,
      ).toBe(false);
    });

    it('valida certificaciones y guía del sitio', () => {
      expect(
        CertificationSchema.safeParse({
          id: 'nvidia-dli',
          title: 'Fundamentals of Deep Learning',
          issuer: 'NVIDIA DLI',
          category: 'ia',
        }).success,
      ).toBe(true);

      expect(
        SiteGuideFileSchema.safeParse({
          items: [
            {
              id: 'ver-cv',
              category: 'cv',
              question: { es: '¿Dónde veo la hoja de vida?' },
              answer: { es: 'Usa el botón Hoja de vida en la barra superior o inferior.' },
            },
          ],
        }).success,
      ).toBe(true);

      expect(SiteGuideFileSchema.safeParse({ items: [] }).success).toBe(false);
    });
  });
});
