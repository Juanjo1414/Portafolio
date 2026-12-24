/**
 * Pruebas de integración de `JsonContentRepository`.
 *
 * Usa un juego de archivos en memoria para no depender del CV real, validando
 * tanto la carga correcta (con caché) como los mensajes de error claros cuando
 * falta un archivo o falla una regla Zod.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { ContentValidationError, JsonContentRepository } from './json-content-repository';

describe('JsonContentRepository', () => {
  let files: Record<string, unknown>;

  beforeEach(() => {
    files = {};
    files['profile.json'] = {
      fullName: 'Juan José Jaramillo Mora',
      shortName: 'Juanjo',
      headline: { es: 'Ingeniería de Sistemas' },
      summary: { es: 'Resumen de prueba.' },
      location: 'Medellín, Colombia',
      availability: { open: true },
      photo: '/images/profile.svg',
      email: 'test@example.com',
      links: {
        github: 'https://github.com/Juanjo1414',
        linkedin: 'https://www.linkedin.com/in/example',
      },
      languages: [{ name: { es: 'Español' }, level: { es: 'Nativo' } }],
    };
    files['projects.json'] = {
      items: [
        {
          slug: 'demo-app',
          title: 'Demo App',
          summary: { es: 'Resumen' },
          description: { es: 'Descripción' },
          role: { es: 'Autor' },
          status: 'produccion',
          stack: ['TypeScript'],
          cover: '/projects/demo-app/cover.svg',
          startDate: '2025-05',
        },
      ],
    };
    files['experience.json'] = { items: [] };
    files['education.json'] = { items: [] };
    files['skills.json'] = {
      items: [
        {
          id: 'core',
          name: { es: 'Lenguajes' },
          items: [{ name: 'TypeScript', level: 'avanzado', featured: true }],
        },
      ],
    };
    files['certifications.json'] = { items: [] };
    files['site-guide.json'] = {
      items: [
        {
          id: 'como-usar',
          category: 'navegacion',
          question: { es: '¿Cómo uso el sitio?' },
          answer: { es: 'Haz clic en cualquier ícono.' },
        },
      ],
    };
  });

  it('carga, valida y memoriza todos los archivos de contenido', () => {
    const repo = new JsonContentRepository(files);

    const first = repo.getAll();
    const second = repo.getAll();

    expect(first).toBe(second);
    expect(repo.getProfile().shortName).toBe('Juanjo');
    expect(repo.getProjects()).toHaveLength(1);
    expect(repo.getExperience()).toEqual([]);
    expect(repo.getEducation()).toEqual([]);
    expect(repo.getSkills()).toHaveLength(1);
    expect(repo.getCertifications()).toEqual([]);
    expect(repo.getSiteGuide()).toHaveLength(1);
  });

  it('lanza ContentValidationError indicando el archivo y el campo cuando un dato es inválido', () => {
    files['profile.json'] = {
      fullName: 'Juan',
      email: 'correo-malo',
    };

    const repo = new JsonContentRepository(files);

    expect(() => repo.getProfile()).toThrow(ContentValidationError);
    expect(() => repo.getProfile()).toThrow(/content\/profile\.json/);
  });

  it('lanza ContentValidationError claro cuando falta un archivo obligatorio', () => {
    delete files['projects.json'];
    const repo = new JsonContentRepository(files);

    expect(() => repo.getProjects()).toThrow(/content\/projects\.json.*no existe/);
  });
});
