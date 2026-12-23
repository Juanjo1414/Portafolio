/**
 * Pruebas unitarias de las factories de prueba (`src/test/factories.ts`).
 *
 * Aseguran que los datos sintéticos generados siempre cumplan el esquema real
 * `PortfolioContentSchema` y que el repositorio falso respete `ContentRepository`.
 */

import { describe, expect, it } from 'vitest';
import { PortfolioContentSchema } from '@/core/content/schemas';
import { makeFakeContentRepository, makePortfolioContent, makeProject } from './factories';

describe('factories de prueba de contenido', () => {
  it('generan un PortfolioContent completamente válido según PortfolioContentSchema', () => {
    const content = makePortfolioContent();
    const parsed = PortfolioContentSchema.safeParse(content);
    expect(parsed.success).toBe(true);
  });

  it('permiten sobreescribir campos puntuales y exponen un ContentRepository en memoria', () => {
    const customProject = makeProject({ slug: 'custom-slug', title: 'Custom' });
    const repo = makeFakeContentRepository(makePortfolioContent({ projects: [customProject] }));

    expect(repo.getProjects()).toHaveLength(1);
    expect(repo.getProjects()[0]?.slug).toBe('custom-slug');
    expect(repo.getProfile().shortName).toBe('Ada');
    expect(repo.getAll().projects).toEqual(repo.getProjects());
  });
});
