/**
 * Pruebas unitarias y snapshot de `buildKnowledgeBase`.
 *
 * Usa `makePortfolioContent()` para que el snapshot sea determinista y no
 * dependa de los datos reales de Juan.
 */

import { describe, expect, it } from 'vitest';
import { makePortfolioContent } from '@/test/factories';
import { buildKnowledgeBase } from './knowledge-base';

describe('Base de conocimiento del asistente', () => {
  it('genera un documento Markdown estructurado y estable con todas las secciones', () => {
    const content = makePortfolioContent();
    const markdown = buildKnowledgeBase(content);

    expect(markdown).toContain('# Perfil');
    expect(markdown).toContain(content.profile.fullName);
    expect(markdown).toContain('# Educación');
    expect(markdown).toContain('# Experiencia y programas');
    expect(markdown).toContain('# Habilidades técnicas');
    expect(markdown).toContain('# Proyectos');
    expect(markdown).toContain('# Guía de uso del portafolio');
    expect(markdown).toContain('# Sobre este portafolio (JuanjoOS)');
    expect(markdown).toMatchSnapshot();
  });
});
