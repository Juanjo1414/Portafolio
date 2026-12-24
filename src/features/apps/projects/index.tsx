'use client';

/**
 * Aplicación "Proyectos" (`src/features/apps/projects/`).
 *
 * Muestra la galería de proyectos leídos desde `content/projects.json` (vía
 * `usePortfolioContent`), con buscador en vivo, filtro por tecnología, separación
 * entre destacados y el resto, estado vacío con salida y vista de detalle.
 * Soporta apertura directa de un proyecto mediante `props.projectSlug`.
 */

import { Search, X } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import type { AppComponentProps } from '@/config/apps';
import {
  getAllProjectTechnologies,
  getProjectBySlug,
  getProjectsByTech,
  getSortedProjects,
  resolveLocalized,
} from '@/core/content/selectors';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import { ProjectCard } from './ProjectCard';
import { ProjectDetail } from './ProjectDetail';

/**
 * Componente principal de la app Proyectos.
 *
 * @param props  Props estándar de ventana, incluyendo opcionalmente `props.projectSlug`.
 * @returns Galería filtrable o vista de detalle del proyecto seleccionado.
 */
export default function ProjectsApp({ props }: AppComponentProps): ReactNode {
  const { locale, t } = useT();
  const { projects } = usePortfolioContent();

  const incomingSlug = typeof props?.projectSlug === 'string' ? props.projectSlug : null;
  // Guardamos la selección del usuario vinculada al `incomingSlug` actual; si otra app
  // reabre Proyectos apuntando a otro slug, el nuevo destino se refleja sin `useEffect`.
  const [selection, setSelection] = useState<{
    slug: string | null;
    forIncoming: string | null;
  } | null>(null);
  const [query, setQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string>('');

  const selectedSlug =
    selection && selection.forIncoming === incomingSlug ? selection.slug : incomingSlug;

  const setSelectedSlug = (slug: string | null): void => {
    setSelection({ slug, forIncoming: incomingSlug });
  };

  const technologies = useMemo(() => getAllProjectTechnologies(projects), [projects]);

  const filteredProjects = useMemo(() => {
    const byTech = selectedTech
      ? getProjectsByTech(projects, selectedTech)
      : getSortedProjects(projects);
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return byTech;
    }

    return byTech.filter((project) => {
      const haystack = [
        project.title,
        resolveLocalized(project.summary, locale),
        resolveLocalized(project.description, locale),
        ...project.stack,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [locale, projects, query, selectedTech]);

  const selectedProject = selectedSlug ? getProjectBySlug(projects, selectedSlug) : undefined;

  if (selectedProject) {
    return <ProjectDetail project={selectedProject} onBack={() => setSelectedSlug(null)} />;
  }

  const featured = filteredProjects.filter((p) => p.featured);
  const others = filteredProjects.filter((p) => !p.featured);
  const hasActiveFilters = Boolean(query.trim() || selectedTech);

  return (
    <div className="flex h-full flex-col gap-5 overflow-x-hidden overflow-y-auto p-5 sm:p-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {t('apps.projects.title')}
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {filteredProjects.length} {t('projects.countLabel')}
          </span>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t('projects.searchLabel')}
            placeholder={t('projects.searchPlaceholder')}
            className="min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] py-2 pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filtrar por tecnología"
          className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
        >
          <button
            type="button"
            aria-pressed={selectedTech === ''}
            onClick={() => setSelectedTech('')}
            className={cn(
              'min-h-11 shrink-0 rounded-lg border px-3 py-1 text-xs font-medium transition-colors sm:min-h-9',
              selectedTech === ''
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
            )}
          >
            {t('projects.allTechnologies')}
          </button>

          {technologies.map((tech) => {
            const active = selectedTech.toLowerCase() === tech.toLowerCase();
            return (
              <button
                key={tech}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTech(active ? '' : tech)}
                className={cn(
                  'min-h-11 shrink-0 rounded-lg border px-3 py-1 font-mono text-xs transition-colors sm:min-h-9',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                )}
              >
                {tech}
              </button>
            );
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-elevated)] p-8 text-center">
          <p className="text-base font-semibold text-[var(--text-primary)]">
            {t('projects.emptyTitle')}
          </p>
          <p className="max-w-sm text-sm text-[var(--text-secondary)]">
            {t('projects.emptyDescription')}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedTech('');
              }}
              className="mt-1 min-h-11 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)]"
            >
              {t('projects.clearFilters')}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {featured.length > 0 && (
            <section aria-labelledby="projects-featured-heading" className="space-y-3">
              <h3
                id="projects-featured-heading"
                className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
              >
                {t('projects.featuredHeading')}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {featured.map((project) => (
                  <ProjectCard key={project.slug} project={project} onSelect={setSelectedSlug} />
                ))}
              </div>
            </section>
          )}

          {others.length > 0 && (
            <section aria-labelledby="projects-more-heading" className="space-y-3">
              <h3
                id="projects-more-heading"
                className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
              >
                {t('projects.moreHeading')}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {others.map((project) => (
                  <ProjectCard key={project.slug} project={project} onSelect={setSelectedSlug} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
