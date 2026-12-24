/**
 * Pruebas unitarias del motor de búsqueda puro (`search-index.ts`).
 *
 * Utilizan exclusivamente datos sintéticos de `src/test/factories.ts` para no
 * acoplarse al CV real.
 */

import { describe, expect, it } from 'vitest';
import { makePortfolioContent, makeProject, makeSkillGroup } from '@/test/factories';
import { normalizeQuery, type SearchableApp, searchPortfolio } from './search-index';

const APPS: SearchableApp[] = [
  {
    id: 'about',
    title: 'Sobre mí',
    subtitle: 'Perfil y enfoque',
    keywords: ['biografia', 'perfil'],
  },
  {
    id: 'resume',
    title: 'Currículum',
    subtitle: 'Hoja de vida y formación',
    keywords: ['cv', 'experiencia'],
  },
  {
    id: 'projects',
    title: 'Proyectos',
    subtitle: 'Trabajo técnico',
    keywords: ['repositorios', 'demos'],
  },
];

describe('search-index', () => {
  it('normaliza mayúsculas, espacios y tildes', () => {
    expect(normalizeQuery('  Currículum  ')).toBe('curriculum');
    expect(normalizeQuery('Búsqueda')).toBe('busqueda');
  });

  it('devuelve lista vacía cuando la consulta está en blanco', () => {
    const content = makePortfolioContent();
    expect(
      searchPortfolio('   ', { apps: APPS, projects: content.projects, skills: content.skills }),
    ).toEqual([]);
  });

  it('encuentra apps por título o palabra clave ignorando tildes', () => {
    const content = makePortfolioContent();
    const byTitle = searchPortfolio('curriculum', {
      apps: APPS,
      projects: content.projects,
      skills: content.skills,
    });
    expect(byTitle[0]?.appId).toBe('resume');
    expect(byTitle[0]?.kind).toBe('app');

    const byKeyword = searchPortfolio('biografia', {
      apps: APPS,
      projects: content.projects,
      skills: content.skills,
    });
    expect(byKeyword[0]?.appId).toBe('about');
  });

  it('encuentra proyectos y adjunta projectSlug para abrir el detalle directamente', () => {
    const content = makePortfolioContent({
      projects: [
        makeProject({
          slug: 'plataforma-demo',
          title: 'Plataforma Demo 3D',
          summary: { es: 'Visualizador interactivo' },
          stack: ['Three.js', 'TypeScript'],
        }),
      ],
    });

    const results = searchPortfolio('plataforma', {
      apps: APPS,
      projects: content.projects,
      skills: content.skills,
    });

    const projectResult = results.find((r) => r.kind === 'project');
    expect(projectResult).toBeDefined();
    expect(projectResult?.appId).toBe('projects');
    expect(projectResult?.props).toEqual({ projectSlug: 'plataforma-demo' });
  });

  it('encuentra habilidades, prioriza por relevancia y respeta el límite máximo', () => {
    const content = makePortfolioContent({
      projects: [
        makeProject({ slug: 'p1', title: 'Alpha', stack: ['Kubernetes'] }),
        makeProject({ slug: 'p2', title: 'Beta', stack: ['Kubernetes'] }),
      ],
      skills: [
        makeSkillGroup({
          id: 'cloud',
          name: { es: 'Nube y DevOps' },
          items: [
            { name: 'Kubernetes', level: 'intermedio', featured: true },
            { name: 'Terraform', level: 'base', featured: false },
          ],
        }),
      ],
    });

    const results = searchPortfolio('kubernetes', {
      apps: APPS,
      projects: content.projects,
      skills: content.skills,
      limit: 2,
    });

    expect(results).toHaveLength(2);
    // La coincidencia exacta de nombre de habilidad debe ir primero
    expect(results[0]?.kind).toBe('skill');
    expect(results[0]?.title).toBe('Kubernetes');
    expect(results[0]?.appId).toBe('resume');
  });
});
