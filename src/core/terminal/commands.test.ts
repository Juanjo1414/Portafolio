/**
 * Pruebas unitarias del motor de comandos de la Terminal.
 */

import { describe, expect, it } from 'vitest';
import { makePortfolioContent } from '@/test/factories';
import { autocompleteTerminalInput, runTerminalCommand } from './commands';

describe('Comandos de la Terminal', () => {
  const content = makePortfolioContent();
  const ctx = { content, locale: 'es' as const, history: ['help', 'whoami'] };

  it('ejecuta help, whoami, ls projects, skills, contact y history', () => {
    expect(runTerminalCommand('help', ctx).lines.join('\n')).toContain('whoami');
    expect(runTerminalCommand('whoami', ctx).lines.join('\n')).toContain(content.profile.fullName);
    expect(runTerminalCommand('ls projects', ctx).lines.join('\n')).toContain(
      content.projects[0]!.slug,
    );
    expect(runTerminalCommand('skills', ctx).lines.length).toBeGreaterThan(0);
    expect(runTerminalCommand('contact', ctx).lines.join('\n')).toContain(content.profile.email);
    expect(runTerminalCommand('history', ctx).lines.join('\n')).toContain('whoami');
  });

  it('cat muestra información del proyecto y reporta slugs inexistentes', () => {
    const slug = content.projects[0]!.slug;
    expect(runTerminalCommand(`cat ${slug}`, ctx).lines.join('\n')).toContain(
      content.projects[0]!.title,
    );
    expect(runTerminalCommand('cat no-existe', ctx).lines.join('\n')).toContain('No existe');
  });

  it('open, theme y clear devuelven los efectos esperados', () => {
    expect(runTerminalCommand('open resume', ctx).effect).toEqual({
      type: 'open_app',
      appId: 'resume',
    });
    expect(runTerminalCommand('theme claro', ctx).effect).toEqual({
      type: 'set_theme',
      theme: 'light',
    });
    expect(runTerminalCommand('clear', ctx).effect).toEqual({ type: 'clear' });
  });

  it('autocompleta nombres de comando y slugs de proyecto', () => {
    expect(autocompleteTerminalInput('who', content)).toBe('whoami');
    expect(autocompleteTerminalInput('cat ', content)).toBe(`cat ${content.projects[0]!.slug}`);
  });

  it('skills muestra en el idioma activo los nombres que tienen traducción', () => {
    const [group] = content.skills;
    const translated = {
      ...content,
      skills: [
        {
          ...group!,
          items: [{ ...group!.items[0]!, name: { es: 'Bases de datos', en: 'Databases' } }],
        },
      ],
    };

    expect(
      runTerminalCommand('skills', { ...ctx, content: translated, locale: 'en' }).lines.join(' '),
    ).toMatch(/: Databases$/);
  });
});
