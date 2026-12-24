/**
 * Pruebas unitarias de los selectores puros de contenido (`selectors.ts`).
 *
 * Verifican resolución de idioma con respaldo en español, ordenamiento de
 * proyectos, filtros insensibles a mayúsculas, orden cronológico de experiencia
 * y educación, y que ningún selector muta los arreglos originales.
 */

import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CV_PDF_EN,
  DEFAULT_CV_PDF_ES,
  getAllProjectTechnologies,
  getCvPdfPath,
  getFeaturedProjects,
  getProjectBySlug,
  getProjectsByTech,
  getSiteGuideByCategory,
  getSkillsByGroup,
  getSortedEducation,
  getSortedExperience,
  getSortedProjects,
  resolveLocalized,
} from './selectors';
import type {
  EducationEntry,
  ExperienceEntry,
  Profile,
  Project,
  SiteGuideEntry,
  SkillGroup,
} from './types';

const sampleProjects: Project[] = [
  {
    slug: 'alpha',
    title: 'Alpha',
    summary: { es: 'Resumen Alpha' },
    description: { es: 'Descripción Alpha' },
    role: { es: 'Autor' },
    status: 'academico',
    featured: false,
    order: 10,
    stack: ['Python', 'FastAPI'],
    highlights: [],
    links: {},
    cover: '/projects/alpha/cover.svg',
    gallery: [],
    startDate: '2025-01',
  },
  {
    slug: 'beta',
    title: 'Beta',
    summary: { es: 'Resumen Beta' },
    description: { es: 'Descripción Beta' },
    role: { es: 'Full Stack' },
    status: 'produccion',
    featured: true,
    order: 2,
    stack: ['TypeScript', 'Next.js', 'python'],
    highlights: [],
    links: {},
    cover: '/projects/beta/cover.svg',
    gallery: [],
    startDate: '2025-06',
  },
  {
    slug: 'gamma',
    title: 'Gamma',
    summary: { es: 'Resumen Gamma' },
    description: { es: 'Descripción Gamma' },
    role: { es: 'Backend' },
    status: 'en-desarrollo',
    featured: true,
    order: 1,
    stack: ['NestJS', 'Docker'],
    highlights: [],
    links: {},
    cover: '/projects/gamma/cover.svg',
    gallery: [],
    startDate: '2025-02',
  },
  {
    slug: 'delta',
    title: 'Delta',
    summary: { es: 'Resumen Delta' },
    description: { es: 'Descripción Delta' },
    role: { es: 'Autor' },
    status: 'academico',
    featured: false,
    order: 10,
    stack: ['Java', 'Spring Boot'],
    highlights: [],
    links: {},
    cover: '/projects/delta/cover.svg',
    gallery: [],
    startDate: '2026-01',
  },
];

describe('selectores puros de contenido', () => {
  describe('resolveLocalized', () => {
    it('devuelve inglés cuando existe traducción y se solicita en', () => {
      expect(resolveLocalized({ es: 'Hola', en: 'Hello' }, 'en')).toBe('Hello');
    });

    it('recurre al español cuando falta la traducción al inglés', () => {
      expect(resolveLocalized({ es: 'Hola' }, 'en')).toBe('Hola');
      expect(resolveLocalized({ es: 'Hola', en: 'Hello' }, 'es')).toBe('Hola');
    });
  });

  describe('proyectos', () => {
    it('ordena destacados primero, luego por order ascendente y fecha reciente sin mutar entrada', () => {
      const copy = [...sampleProjects];
      const sorted = getSortedProjects(sampleProjects);

      expect(sorted.map((p) => p.slug)).toEqual(['gamma', 'beta', 'delta', 'alpha']);
      expect(sampleProjects).toEqual(copy);
    });

    it('obtiene proyectos destacados respetando el límite opcional', () => {
      expect(getFeaturedProjects(sampleProjects).map((p) => p.slug)).toEqual(['gamma', 'beta']);
      expect(getFeaturedProjects(sampleProjects, 1).map((p) => p.slug)).toEqual(['gamma']);
      expect(getFeaturedProjects(sampleProjects, 0)).toEqual([]);
    });

    it('encuentra un proyecto por slug normalizado y devuelve undefined si no existe', () => {
      expect(getProjectBySlug(sampleProjects, ' BETA ')?.title).toBe('Beta');
      expect(getProjectBySlug(sampleProjects, 'inexistente')).toBeUndefined();
    });

    it('filtra proyectos por tecnología sin distinguir mayúsculas y devuelve todos si el filtro está vacío', () => {
      expect(getProjectsByTech(sampleProjects, 'PYTHON').map((p) => p.slug)).toEqual([
        'beta',
        'alpha',
      ]);
      expect(getProjectsByTech(sampleProjects, '   ')).toHaveLength(4);
    });

    it('extrae tecnologías únicas ordenadas alfabéticamente sin duplicados por capitalización', () => {
      expect(getAllProjectTechnologies(sampleProjects)).toEqual([
        'Docker',
        'FastAPI',
        'Java',
        'NestJS',
        'Next.js',
        'Python',
        'Spring Boot',
        'TypeScript',
      ]);
    });
  });

  describe('habilidades, experiencia, educación y guía del sitio', () => {
    it('ordena los grupos de habilidades según su orden ascendente', () => {
      const groups: SkillGroup[] = [
        {
          id: 'b',
          name: { es: 'B' },
          order: 20,
          items: [{ name: 'SQL', level: 'intermedio', featured: false }],
        },
        {
          id: 'a',
          name: { es: 'A' },
          order: 5,
          items: [{ name: 'TS', level: 'avanzado', featured: true }],
        },
      ];
      expect(getSkillsByGroup(groups).map((g) => g.id)).toEqual(['a', 'b']);
    });

    it('ordena experiencia y educación colocando los registros en curso primero y luego los más recientes', () => {
      const experience: ExperienceEntry[] = [
        {
          id: 'pasado-1',
          organization: 'Org A',
          role: { es: 'Dev' },
          location: 'Medellín',
          type: 'laboral',
          startDate: '2024-01',
          endDate: '2024-12',
          summary: { es: 'A' },
          highlights: [],
          stack: [],
        },
        {
          id: 'actual',
          organization: 'Org B',
          role: { es: 'Fellow' },
          location: 'Remoto',
          type: 'fellowship',
          startDate: '2025-02',
          summary: { es: 'B' },
          highlights: [],
          stack: [],
        },
        {
          id: 'pasado-2',
          organization: 'Org C',
          role: { es: 'Dev' },
          location: 'Remoto',
          type: 'academica',
          startDate: '2025-01',
          endDate: '2025-06',
          summary: { es: 'C' },
          highlights: [],
          stack: [],
        },
      ];
      expect(getSortedExperience(experience).map((e) => e.id)).toEqual([
        'actual',
        'pasado-2',
        'pasado-1',
      ]);

      const education: EducationEntry[] = [
        {
          id: 'colegio',
          institution: 'Colegio',
          degree: { es: 'Bachiller' },
          location: 'Medellín',
          startDate: '2017-01',
          endDate: '2022-11',
          highlights: [],
        },
        {
          id: 'eia',
          institution: 'Universidad EIA',
          degree: { es: 'Ingeniería de Sistemas' },
          location: 'Medellín',
          startDate: '2023-01',
          highlights: [],
        },
      ];
      expect(getSortedEducation(education).map((e) => e.id)).toEqual(['eia', 'colegio']);
    });

    it('filtra las preguntas de la guía del sitio por categoría opcional', () => {
      const guide: SiteGuideEntry[] = [
        {
          id: 'cv-1',
          category: 'cv',
          question: { es: '¿Dónde está el CV?' },
          answer: { es: 'En la barra.' },
        },
        {
          id: 'nav-1',
          category: 'navegacion',
          question: { es: '¿Cómo cierro una ventana?' },
          answer: { es: 'Haz clic en la X.' },
        },
      ];
      expect(getSiteGuideByCategory(guide)).toHaveLength(2);
      expect(getSiteGuideByCategory(guide, 'cv').map((g) => g.id)).toEqual(['cv-1']);
    });

    it('resuelve la ruta del PDF en modo automático por idioma y en modo manual', () => {
      const baseProfile = {
        cvPdf: { mode: 'auto' as const },
      } as Profile;
      expect(getCvPdfPath(baseProfile, 'es')).toBe(DEFAULT_CV_PDF_ES);
      expect(getCvPdfPath(baseProfile, 'en')).toBe(DEFAULT_CV_PDF_EN);

      const manualProfile = {
        cvPdf: { mode: 'manual' as const, path: '/cv/custom.pdf' },
      } as Profile;
      expect(getCvPdfPath(manualProfile, 'es')).toBe('/cv/custom.pdf');
    });
  });
});
