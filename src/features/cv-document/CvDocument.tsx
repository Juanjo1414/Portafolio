/**
 * Documento imprimible y accesible del currículum (`CvDocument`).
 *
 * Componente puro (compatible con Server Components y Client Components) que
 * renderiza la hoja de vida completa desde `PortfolioContent` sin requerir
 * JavaScript. Lo reutilizan tanto la ruta SSR `/cv` como el Modo reclutador
 * dentro del sistema operativo (`src/features/recruiter/`).
 */

import { Briefcase, Code2, ExternalLink, Globe, Mail, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  getSkillsByGroup,
  getSortedEducation,
  getSortedExperience,
  getSortedProjects,
  resolveLocalized,
} from '@/core/content/selectors';
import type { Locale, PortfolioContent } from '@/core/content/types';
import { CV_LABELS } from '@/core/content/cv-labels';
import { formatDateRange, formatYearMonth } from '@/shared/lib/format-date';

/** Propiedades de `CvDocument`. */
export interface CvDocumentProps {
  /** Contenido completo validado del portafolio. */
  content: PortfolioContent;
  /** Idioma con el que se renderizan los campos localizados (`es` o `en`). */
  locale: Locale;
}

/**
 * Renderiza la hoja de vida estructurada y lista para pantalla o impresión PDF.
 *
 * @param props  Contenido del portafolio e idioma activo.
 * @returns Artículo semántico escaneable para reclutadores y buscadores.
 */
export function CvDocument({ content, locale }: CvDocumentProps): ReactNode {
  const { profile } = content;
  const copy = CV_LABELS[locale];
  const education = getSortedEducation(content.education);
  const experience = getSortedExperience(content.experience);
  const projects = getSortedProjects(content.projects).filter((p) => p.featured);
  const skillGroups = getSkillsByGroup(content.skills);

  return (
    <article className="cv-print-sheet mx-auto max-w-4xl space-y-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-window)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-window)] sm:p-10">
      <header className="space-y-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">{profile.fullName}</h1>
          <p className="text-sm font-medium text-[var(--text-secondary)] sm:text-base">
            {resolveLocalized(profile.headline, locale)}
          </p>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)] sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>{profile.location}</span>
          </span>
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] hover:underline"
          >
            <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>{profile.email}</span>
          </a>
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] hover:underline"
          >
            <Code2 className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] hover:underline"
          >
            <Briefcase className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          {profile.links.website && (
            <a
              href={profile.links.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] hover:underline"
            >
              <Globe className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <span>Web</span>
            </a>
          )}
        </div>
      </header>

      <section aria-labelledby="cv-summary" className="space-y-2">
        <h2
          id="cv-summary"
          className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase"
        >
          {copy.summary}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {resolveLocalized(profile.summary, locale)}
        </p>
      </section>

      {experience.length > 0 && (
        <section aria-labelledby="cv-experience" className="space-y-3">
          <h2
            id="cv-experience"
            className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase"
          >
            {copy.experience}
          </h2>
          <div className="space-y-4">
            {experience.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                    {resolveLocalized(item.role, locale)} · {item.organization}
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {formatDateRange(item.startDate, item.endDate, locale)}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {resolveLocalized(item.summary, locale)}
                </p>
                {item.highlights.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.highlights.map((highlight) => (
                      <li key={highlight.es}>{resolveLocalized(highlight, locale)}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section aria-labelledby="cv-projects" className="space-y-3">
          <h2
            id="cv-projects"
            className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase"
          >
            {copy.projects}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project.slug}
                className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {project.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {resolveLocalized(project.summary, locale)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    {project.stack.slice(0, 4).join(' · ')}
                  </p>
                  <div className="flex gap-2 text-xs">
                    {project.links.repo && (
                      <a
                        href={project.links.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                      >
                        {copy.repo}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    {project.links.demo && (
                      <a
                        href={project.links.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                      >
                        {copy.demo}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section aria-labelledby="cv-education" className="space-y-3">
          <h2
            id="cv-education"
            className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase"
          >
            {copy.education}
          </h2>
          <div className="space-y-3">
            {education.map((item) => (
              <div key={item.id} className="space-y-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                    {resolveLocalized(item.degree, locale)}
                  </h3>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {formatDateRange(item.startDate, item.endDate, locale)}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  {item.institution}
                  {item.status ? ` · ${resolveLocalized(item.status, locale)}` : ''}
                </p>
                {item.highlights.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.highlights.map((highlight) => (
                      <li key={highlight.es}>{resolveLocalized(highlight, locale)}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {skillGroups.length > 0 && (
        <section aria-labelledby="cv-skills" className="space-y-3">
          <h2
            id="cv-skills"
            className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase"
          >
            {copy.skills}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {skillGroups.map((group) => (
              <div key={group.id} className="space-y-1">
                <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                  {resolveLocalized(group.name, locale)}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {group.items.map((skill) => resolveLocalized(skill.name, locale)).join(', ')}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {content.certifications.length > 0 && (
        <section aria-labelledby="cv-certifications" className="space-y-2.5">
          <h2
            id="cv-certifications"
            className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase"
          >
            {copy.certifications}
          </h2>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            {content.certifications.map((cert) => (
              <li key={cert.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <span>
                  <strong className="font-semibold text-[var(--text-primary)]">
                    {resolveLocalized(cert.title, locale)}
                  </strong>{' '}
                  — {resolveLocalized(cert.issuer, locale)}
                  {cert.date ? `, ${formatYearMonth(cert.date, locale)}` : ''}
                </span>
                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    {copy.credential}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="cv-languages" className="space-y-2">
        <h2
          id="cv-languages"
          className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)] uppercase"
        >
          {copy.languages}
        </h2>
        <ul className="flex flex-wrap gap-2 text-xs text-[var(--text-secondary)]">
          {profile.languages.map((lang) => (
            <li
              key={lang.name.es}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5"
            >
              <strong className="text-[var(--text-primary)]">
                {resolveLocalized(lang.name, locale)}:
              </strong>{' '}
              {resolveLocalized(lang.level, locale)}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
