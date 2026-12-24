'use client';

/**
 * Tarjeta resumida de proyecto para la galería (`ProjectCard.tsx`).
 *
 * Muestra portada, estado, título, resumen de una línea y principales tecnologías.
 * Se activa con un solo clic para abrir la vista detallada (`ProjectDetail.tsx`).
 */

import Image from 'next/image';
import type { ReactNode } from 'react';
import { resolveLocalized } from '@/core/content/selectors';
import type { Project } from '@/core/content/types';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';

/**
 * Color del punto que acompaña al estado. El texto va siempre sobre un fondo
 * sólido para que se lea igual encima de una portada clara o de una oscura.
 */
const STATUS_DOT: Record<Project['status'], string> = {
  produccion: 'bg-emerald-500',
  'en-desarrollo': 'bg-sky-500',
  academico: 'bg-indigo-500',
  archivado: 'bg-[var(--text-muted)]',
};

/** Propiedades recibidas por `ProjectCard`. */
export interface ProjectCardProps {
  /** Proyecto validado a mostrar. */
  project: Project;
  /** Callback ejecutado al seleccionar el proyecto para ver su detalle. */
  onSelect: (slug: string) => void;
}

/**
 * Tarjeta interactiva de proyecto en la galería.
 *
 * @param props  Proyecto y manejador de selección.
 * @returns Botón accesible que abre el detalle del proyecto.
 */
export function ProjectCard({ project, onSelect }: ProjectCardProps): ReactNode {
  const { locale, t } = useT();
  const isSvg = project.cover.toLowerCase().endsWith('.svg');
  const visibleStack = project.stack.slice(0, 4);
  const extraCount = Math.max(0, project.stack.length - visibleStack.length);

  return (
    <button
      type="button"
      onClick={() => onSelect(project.slug)}
      data-testid={`project-card-${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-left transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-lg"
    >
      <div className="relative aspect-video w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--surface-bg)]">
        <Image
          src={project.cover}
          alt={project.title}
          width={480}
          height={270}
          unoptimized={isSvg}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]">
          <span
            aria-hidden="true"
            className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[project.status])}
          />
          {t(`projects.status.${project.status}`)}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
            {project.title}
          </h4>
          <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {resolveLocalized(project.summary, locale)}
          </p>
        </div>

        <ul className="flex flex-wrap gap-1.5">
          {visibleStack.map((tech) => (
            <li
              key={tech}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
            >
              {tech}
            </li>
          ))}
          {extraCount > 0 && (
            <li className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
              +{extraCount}
            </li>
          )}
        </ul>
      </div>
    </button>
  );
}
