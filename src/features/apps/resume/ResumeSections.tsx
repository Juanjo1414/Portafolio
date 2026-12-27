'use client';

/**
 * Secciones modulares de la aplicación "Hoja de vida" (`ResumeSections.tsx`).
 *
 * Separa educación, experiencia, habilidades y certificaciones en componentes
 * pequeños y enfocados (SRP) para mantener la app fácil de leer y mantener.
 */

import { Award, Briefcase, ExternalLink, GraduationCap, Wrench } from 'lucide-react';
import type { ReactNode } from 'react';
import { resolveLocalized } from '@/core/content/selectors';
import type {
  Certification,
  EducationEntry,
  ExperienceEntry,
  SkillGroup,
} from '@/core/content/types';
import { useT } from '@/shared/i18n/useT';
import { formatDateRange, formatYearMonth } from '@/shared/lib/format-date';

/**
 * Sección de formación académica.
 *
 * @param props  Lista ordenada de estudios.
 * @returns Tarjetas de educación con fechas y aspectos destacados.
 */
export function ResumeEducationSection({ items }: { items: readonly EducationEntry[] }): ReactNode {
  const { locale, t } = useT();
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="resume-edu-heading" className="space-y-3">
      <h3
        id="resume-edu-heading"
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
      >
        <GraduationCap className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span>{t('resume.educationHeading')}</span>
      </h3>

      <div className="space-y-3">
        {items.map((edu) => (
          <article
            key={edu.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                {resolveLocalized(edu.degree, locale)}
              </h4>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {formatDateRange(edu.startDate, edu.endDate, locale)}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium text-[var(--accent)]">
              {edu.institution} · {edu.location}
            </p>
            {edu.status && (
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {resolveLocalized(edu.status, locale)}
              </p>
            )}
            {edu.highlights.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                {edu.highlights.map((item) => (
                  <li key={item.es}>{resolveLocalized(item, locale)}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Sección de experiencia laboral, fellowships y becas.
 *
 * @param props  Lista ordenada cronológicamente de experiencias.
 * @returns Tarjetas de experiencia con resumen, logros y stack.
 */
export function ResumeExperienceSection({
  items,
}: {
  items: readonly ExperienceEntry[];
}): ReactNode {
  const { locale, t } = useT();
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="resume-exp-heading" className="space-y-3">
      <h3
        id="resume-exp-heading"
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
      >
        <Briefcase className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span>{t('resume.experienceHeading')}</span>
      </h3>

      <div className="space-y-3">
        {items.map((exp) => (
          <article
            key={exp.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                {resolveLocalized(exp.role, locale)}
              </h4>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {formatDateRange(exp.startDate, exp.endDate, locale)}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium text-[var(--accent)]">
              {[exp.organization, exp.location].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {resolveLocalized(exp.summary, locale)}
            </p>
            {exp.highlights.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                {exp.highlights.map((item) => (
                  <li key={item.es}>{resolveLocalized(item, locale)}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Sección de grupos de habilidades técnicas.
 *
 * @param props  Grupos de habilidades ordenados.
 * @returns Cuadrícula de grupos con chips de tecnologías.
 */
export function ResumeSkillsSection({ groups }: { groups: readonly SkillGroup[] }): ReactNode {
  const { locale, t } = useT();
  if (groups.length === 0) return null;

  return (
    <section aria-labelledby="resume-skills-heading" className="space-y-3">
      <h3
        id="resume-skills-heading"
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
      >
        <Wrench className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span>{t('resume.skillsHeading')}</span>
      </h3>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {groups.map((group) => (
          <div
            key={group.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
          >
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              {resolveLocalized(group.name, locale)}
            </h4>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {group.items.map((skill) => (
                <li
                  key={resolveLocalized(skill.name, 'es')}
                  className={
                    skill.featured
                      ? 'rounded-md border border-[var(--border-active)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]'
                      : 'rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]'
                  }
                >
                  {resolveLocalized(skill.name, locale)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Sección de certificaciones y reconocimientos.
 *
 * @param props  Lista de certificaciones.
 * @returns Cuadrícula de certificaciones con enlace seguro a credencial si existe.
 */
export function ResumeCertificationsSection({
  items,
}: {
  items: readonly Certification[];
}): ReactNode {
  const { locale, t } = useT();
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="resume-certs-heading" className="space-y-3">
      <h3
        id="resume-certs-heading"
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
      >
        <Award className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span>{t('resume.certificationsHeading')}</span>
      </h3>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {items.map((cert) => (
          <article
            key={cert.id}
            className="flex flex-col justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
          >
            <div>
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                {resolveLocalized(cert.title, locale)}
              </h4>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {resolveLocalized(cert.issuer, locale)}
                {cert.date ? ` · ${formatYearMonth(cert.date, locale)}` : ''}
              </p>
              {cert.summary && (
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {resolveLocalized(cert.summary, locale)}
                </p>
              )}
            </div>

            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('resume.viewCredential')}</span>
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
