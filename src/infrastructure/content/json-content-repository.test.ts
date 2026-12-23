/**
 * Pruebas de integración de `JsonContentRepository`.
 *
 * Usa un directorio temporal aislado para no depender del CV real, validando
 * tanto la carga correcta (con caché) como los mensajes de error claros cuando
 * falta un archivo o falla una regla Zod.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ContentValidationError, JsonContentRepository } from './json-content-repository';

function writeJson(dir: string, name: string, data: unknown): void {
  fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2), 'utf8');
}

describe('JsonContentRepository', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'juanjo-os-content-'));
    writeJson(tempDir, 'profile.json', {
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
      languages: [{ name: { es: 'Español' }, level: 'Nativo' }],
    });
    writeJson(tempDir, 'projects.json', {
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
    });
    writeJson(tempDir, 'experience.json', { items: [] });
    writeJson(tempDir, 'education.json', { items: [] });
    writeJson(tempDir, 'skills.json', {
      items: [
        {
          id: 'core',
          name: { es: 'Lenguajes' },
          items: [{ name: 'TypeScript', level: 'avanzado', featured: true }],
        },
      ],
    });
    writeJson(tempDir, 'certifications.json', { items: [] });
    writeJson(tempDir, 'site-guide.json', {
      items: [
        {
          id: 'como-usar',
          category: 'navegacion',
          question: { es: '¿Cómo uso el sitio?' },
          answer: { es: 'Haz clic en cualquier ícono.' },
        },
      ],
    });
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('carga, valida y memoriza todos los archivos de contenido', () => {
    const repo = new JsonContentRepository(tempDir);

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
    writeJson(tempDir, 'profile.json', {
      fullName: 'Juan',
      email: 'correo-malo',
    });

    const repo = new JsonContentRepository(tempDir);

    expect(() => repo.getProfile()).toThrow(ContentValidationError);
    expect(() => repo.getProfile()).toThrow(/content\/profile\.json/);
  });

  it('lanza ContentValidationError claro cuando falta un archivo obligatorio', () => {
    fs.unlinkSync(path.join(tempDir, 'projects.json'));
    const repo = new JsonContentRepository(tempDir);

    expect(() => repo.getProjects()).toThrow(/content\/projects\.json.*no existe/);
  });
});
