'use client';

/**
 * Vista detallada de un proyecto individual (`ProjectDetail.tsx`).
 *
 * Muestra portada, rol, fechas formateadas, descripción completa, aspectos clave,
 * tecnologías, capturas adicionales (si existen) y enlaces externos seguros con
 * `rel="noopener noreferrer"`.
 */

import { ArrowLeft, Calendar, CheckCircle2, Code2, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { resolveLocalized } from '@/core/content/selectors';
import type { Project } from '@/core/content/types';
import { useT } from '@/shared/i18n/useT';
import { formatDateRange } from '@/shared/lib/format-date';

/** Propiedades recibidas por `ProjectDetail`. */
export interface ProjectDetailProps {
  /** Proyecto seleccionado para inspeccionar en detalle. */
  project: Project;
  /** Callback para regresar a la galería completa. */
  onBack: () => void;
}

/**
 * Vista completa de un proyecto dentro de la app Proyectos.
 *
 * @param props  Proyecto y acción de regreso.
 * @returns Panel scrollable con toda la ficha técnica del proyecto.
 */
export function ProjectDetail({ project, onBack }: ProjectDetailProps): ReactNode {
  const { locale, t } = useT();
  const isCoverSvg = project.cover.toLowerCase().endsWith('.svg');

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('projects.backToList')}</span>
        </button>

        <span className="rounded-full border border-[var(--border-active)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent)]">
          {t(`projects.status.${project.status}`)}
        </span>
      </div>

      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)]">
        <Image
          src={project.cover}
          alt={project.title}
          width={960}
          height={540}
          unoptimized={isCoverSvg}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          {project.title}
        </h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-secondary)]">
            {resolveLocalized(project.role, locale)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            {formatDateRange(project.startDate, project.endDate, locale)}
          </span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        {resolveLocalized(project.description, locale)}
      </p>

      {(project.links.repo || project.links.demo) && (
        <div className="flex flex-wrap gap-2.5">
          {project.links.demo && (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>{t('projects.openDemo')}</span>
            </a>
          )}
          {project.links.repo && (
            <a
              href={project.links.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
            >
              <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('projects.openRepo')}</span>
            </a>
          )}
        </div>
      )}

      {project.highlights.length > 0 && (
        <section aria-labelledby="project-highlights-heading" className="space-y-2.5">
          <h3
            id="project-highlights-heading"
            className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
          >
            {t('projects.highlightsHeading')}
          </h3>
          <ul className="space-y-2">
            {project.highlights.map((item) => (
              <li
                key={item.es}
                className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>{resolveLocalized(item, locale)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="project-stack-heading" className="space-y-2.5">
        <h3
          id="project-stack-heading"
          className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
        >
          {t('projects.stackHeading')}
        </h3>
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)]"
            >
              {tech}
            </li>
          ))}
        </ul>
      </section>

      {project.gallery.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {project.gallery.map((imgPath, idx) => (
            <div
              key={imgPath}
              className="relative aspect-video overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)]"
            >
              <Image
                src={imgPath}
                alt={`${project.title} — ${t('projects.screenshot')} ${idx + 1}`}
                width={480}
                height={270}
                unoptimized={imgPath.toLowerCase().endsWith('.svg')}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
