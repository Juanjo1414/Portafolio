/**
 * Generador puro de la base de conocimiento Markdown del asistente IA (`knowledge-base.ts`).
 *
 * Convierte el `PortfolioContent` validado en un documento conciso y estructurado
 * que se inyecta en el `<conocimiento>` del prompt de sistema. Así, el asistente
 * nunca tiene datos de Juan escritos a mano y refleja automáticamente cada cambio
 * hecho en `content/*.json`.
 */

import {
  getSkillsByGroup,
  getSortedEducation,
  getSortedExperience,
  getSortedProjects,
  resolveLocalized,
} from '../content/selectors';
import type { PortfolioContent } from '../content/types';

/**
 * Construye el documento Markdown completo con los datos oficiales del portafolio.
 *
 * @param content  Contenido validado cargado desde `content/*.json`.
 * @returns Documento estructurado listo para incrustarse en el system prompt.
 */
export function buildKnowledgeBase(content: PortfolioContent): string {
  const { profile, siteGuide } = content;
  const projects = getSortedProjects(content.projects);
  const experience = getSortedExperience(content.experience);
  const education = getSortedEducation(content.education);
  const skillGroups = getSkillsByGroup(content.skills);

  const lines: string[] = [
    '# Perfil',
    `- Nombre completo: ${profile.fullName}`,
    `- Nombre corto: ${profile.shortName}`,
    `- Titular: ${resolveLocalized(profile.headline, 'es')}`,
    `- Ubicación: ${profile.location}`,
    `- Resumen: ${resolveLocalized(profile.summary, 'es')}`,
    `- Disponibilidad: ${profile.availability.open ? 'Disponible' : 'Ocupado actualmente'}${profile.availability.note ? ` (${resolveLocalized(profile.availability.note, 'es')})` : ''}`,
    `- Correo: ${profile.email}`,
    `- GitHub: ${profile.links.github}`,
    `- LinkedIn: ${profile.links.linkedin}`,
  ];

  if (profile.links.website) {
    lines.push(`- Sitio web: ${profile.links.website}`);
  }

  lines.push(
    `- Idiomas: ${profile.languages.map((lang) => `${resolveLocalized(lang.name, 'es')} (${resolveLocalized(lang.level, 'es')})`).join(', ')}`,
  );

  if (profile.focusAreas.length > 0) {
    lines.push('', '## Áreas de enfoque');
    for (const area of profile.focusAreas) {
      lines.push(
        `- ${resolveLocalized(area.title, 'es')}: ${resolveLocalized(area.description, 'es')} (Stack: ${area.stack.join(', ')})`,
      );
    }
  }

  lines.push('', '# Educación');
  for (const item of education) {
    const end = item.endDate ?? 'Presente';
    const statusText = item.status ? ` ${resolveLocalized(item.status, 'es')}` : '';
    lines.push(
      `- ${resolveLocalized(item.degree, 'es')} — ${item.institution} (${item.startDate} – ${end}).${statusText}`,
    );
  }

  lines.push('', '# Experiencia y programas');
  for (const item of experience) {
    const end = item.endDate ?? 'Presente';
    lines.push(
      `- ${resolveLocalized(item.role, 'es')} en ${item.organization} (${item.startDate} – ${end}): ${resolveLocalized(item.summary, 'es')}`,
    );
  }

  lines.push('', '# Habilidades técnicas');
  for (const group of skillGroups) {
    const items = group.items.map((skill) => resolveLocalized(skill.name, 'es')).join(', ');
    lines.push(`- ${resolveLocalized(group.name, 'es')}: ${items}`);
  }

  lines.push('', '# Proyectos');
  for (const project of projects) {
    const links: string[] = [];
    if (project.links.repo) links.push(`Repo: ${project.links.repo}`);
    if (project.links.demo) links.push(`Demo: ${project.links.demo}`);
    lines.push(
      `- ${project.title} [slug: ${project.slug}] (${project.status}, destacado: ${project.featured ? 'sí' : 'no'}): ${resolveLocalized(project.summary, 'es')} Stack: ${project.stack.join(', ')}.${links.length > 0 ? ` ${links.join(' | ')}` : ''}`,
    );
  }

  if (content.certifications.length > 0) {
    lines.push('', '# Certificaciones');
    for (const cert of content.certifications) {
      const summary = cert.summary ? `: ${resolveLocalized(cert.summary, 'es')}` : '';
      lines.push(
        `- ${resolveLocalized(cert.title, 'es')} — ${resolveLocalized(cert.issuer, 'es')}${cert.date ? ` (${cert.date})` : ''}${summary}`,
      );
    }
  }

  if (siteGuide.length > 0) {
    lines.push('', '# Guía de uso del portafolio');
    for (const entry of siteGuide) {
      lines.push(
        `- P: ${resolveLocalized(entry.question, 'es')} | R: ${resolveLocalized(entry.answer, 'es')}`,
      );
    }
  }

  lines.push(
    '',
    '# Sobre este portafolio (JuanjoOS)',
    '- Arquitectura por capas limpia en Next.js 16 (App Router), React 19, TypeScript estricto, Tailwind CSS v4, Zod y Zustand.',
    '- Contenido separado del código en `content/*.json`, validado con Zod y con JSON Schema automático.',
    '- Gestor de ventanas puro en `src/core/window-manager/`, shell móvil propio (`MobileShell`), ruta `/cv` SSR imprimible, terminal interactiva, sistema de logros y asistente IA con inversión de dependencias.',
    '- Pruebas unitarias y de componente con Vitest (umbral ≥ 80 %), E2E en escritorio y móvil con Playwright y auditorías axe-core.',
  );

  return lines.join('\n');
}
