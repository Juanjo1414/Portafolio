/**
 * Índice y motor de búsqueda puro del portafolio (`src/core/search/search-index.ts`).
 *
 * Permite buscar al instante sobre aplicaciones registradas, proyectos y
 * habilidades técnicas sin depender de React, del navegador ni de librerías
 * externas. Normaliza mayúsculas y tildes para ofrecer resultados naturales en
 * español e inglés (por ejemplo, `"curriculum"` encuentra `"Currículum"`).
 */

import { resolveLocalized } from '@/core/content/selectors';
import type { Locale, Project, SkillGroup } from '@/core/content/types';
import type { AppId } from '@/core/window-manager/types';

/** Representación mínima de una aplicación indexable por el buscador. */
export interface SearchableApp {
  /** Identificador de la aplicación registrada. */
  id: AppId;
  /** Nombre visible ya traducido. */
  title: string;
  /** Descripción corta mostrada bajo el nombre. */
  subtitle: string;
  /** Palabras clave adicionales para mejorar la relevancia. */
  keywords: readonly string[];
}

/** Categorías de resultado admitidas por el buscador del menú de inicio. */
export type SearchResultKind = 'app' | 'project' | 'skill';

/** Resultado normalizado y puntuado devuelto por `searchPortfolio`. */
export interface SearchResult {
  /** Identificador único del resultado para usar como key en la UI. */
  id: string;
  /** Tipo de entidad encontrada (`app`, `project` o `skill`). */
  kind: SearchResultKind;
  /** Título principal del resultado. */
  title: string;
  /** Subtítulo descriptivo o contexto. */
  subtitle: string;
  /** Aplicación que se abrirá al seleccionar este resultado. */
  appId: AppId;
  /** Parámetros opcionales para la ventana destino (por ejemplo, `{ projectSlug }`). */
  props?: Record<string, unknown>;
  /** Puntuación de relevancia (mayor = más arriba). */
  score: number;
}

/** Entrada agregada aceptada por `searchPortfolio`. */
export interface SearchPortfolioInput {
  /** Aplicaciones disponibles para abrir. */
  apps: readonly SearchableApp[];
  /** Proyectos del portafolio. */
  projects: readonly Project[];
  /** Grupos de habilidades técnicas. */
  skills: readonly SkillGroup[];
  /** Idioma objetivo para textos localizados (`'es'` por defecto). */
  locale?: Locale;
  /** Cantidad máxima de resultados a devolver (`12` por defecto). */
  limit?: number;
}

/**
 * Normaliza un texto eliminando espacios sobrantes, mayúsculas y signos diacríticos.
 *
 * @param text  Cadena original a normalizar.
 * @returns Cadena en minúsculas y sin tildes lista para comparar.
 */
export function normalizeQuery(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Calcula una puntuación simple según si el campo coincide exacto, por prefijo
 * o contiene el término buscado.
 *
 * @param rawField         Texto original del campo evaluado.
 * @param normalizedQuery  Consulta ya normalizada.
 * @param weight           Peso base del campo según su importancia.
 * @returns Puntuación numérica (`0` si no hay coincidencia).
 */
function scoreField(rawField: string, normalizedQuery: string, weight: number): number {
  const field = normalizeQuery(rawField);
  if (!field) return 0;
  if (field === normalizedQuery) return weight + 40;
  if (field.startsWith(normalizedQuery)) return weight + 20;
  if (field.includes(normalizedQuery)) return weight;
  return 0;
}

/**
 * Busca apps, proyectos y habilidades relevantes para una consulta de texto.
 *
 * @param query  Texto escrito por el visitante.
 * @param input  Catálogo de apps, proyectos, habilidades e idioma.
 * @returns Lista ordenada de resultados por relevancia descendente.
 */
export function searchPortfolio(query: string, input: SearchPortfolioInput): SearchResult[] {
  const normalized = normalizeQuery(query);
  if (!normalized) {
    return [];
  }

  const locale = input.locale ?? 'es';
  const limit = Math.max(1, input.limit ?? 12);
  const results: SearchResult[] = [];

  for (const app of input.apps) {
    const keywordScore = Math.max(
      0,
      ...app.keywords.map((keyword) => scoreField(keyword, normalized, 45)),
    );
    const score = Math.max(
      scoreField(app.title, normalized, 80),
      scoreField(app.subtitle, normalized, 35),
      keywordScore,
    );

    if (score > 0) {
      results.push({
        id: `app:${app.id}`,
        kind: 'app',
        title: app.title,
        subtitle: app.subtitle,
        appId: app.id,
        score,
      });
    }
  }

  for (const project of input.projects) {
    const summary = resolveLocalized(project.summary, locale);
    const description = resolveLocalized(project.description, locale);
    const stackScore = Math.max(
      0,
      ...project.stack.map((tech) => scoreField(tech, normalized, 40)),
    );

    const score = Math.max(
      scoreField(project.title, normalized, 85),
      scoreField(project.slug, normalized, 75),
      stackScore,
      scoreField(summary, normalized, 30),
      scoreField(description, normalized, 20),
    );

    if (score > 0) {
      results.push({
        id: `project:${project.slug}`,
        kind: 'project',
        title: project.title,
        subtitle: summary,
        appId: 'projects',
        props: { projectSlug: project.slug },
        score,
      });
    }
  }

  for (const group of input.skills) {
    const groupName = resolveLocalized(group.name, locale);
    for (const skill of group.items) {
      const skillName = resolveLocalized(skill.name, locale);
      const score = Math.max(
        scoreField(skillName, normalized, 60),
        scoreField(groupName, normalized, 25),
      );
      if (score > 0) {
        results.push({
          id: `skill:${group.id}:${skillName}`,
          kind: 'skill',
          title: skillName,
          subtitle: groupName,
          appId: 'resume',
          score,
        });
      }
    }
  }

  return results
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.title.localeCompare(b.title, locale);
    })
    .slice(0, limit);
}
