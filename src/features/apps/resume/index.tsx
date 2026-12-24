'use client';

/**
 * Aplicación "Hoja de vida" (`src/features/apps/resume/`).
 *
 * Muestra el currículum completo estructurado desde `content/` (resumen,
 * formación académica, experiencia y programas, habilidades técnicas,
 * certificaciones e idiomas) junto con un botón destacado para descargar el PDF.
 */

import { Download, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  getCvPdfPath,
  getSkillsByGroup,
  getSortedEducation,
  getSortedExperience,
  resolveLocalized,
} from '@/core/content/selectors';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';
import {
  ResumeCertificationsSection,
  ResumeEducationSection,
  ResumeExperienceSection,
  ResumeSkillsSection,
} from './ResumeSections';

/**
 * Componente principal de la app Hoja de vida.
 *
 * @returns Vista escaneable del CV con botón directo de descarga en PDF.
 */
export default function ResumeApp(): ReactNode {
  const { locale, t } = useT();
  const content = usePortfolioContent();
  const { profile } = content;

  const pdfHref = getCvPdfPath(profile, locale);
  const education = getSortedEducation(content.education);
  const experience = getSortedExperience(content.experience);
  const skillGroups = getSkillsByGroup(content.skills);

  return (
    <div className="flex h-full flex-col gap-6 overflow-x-hidden overflow-y-auto p-5 sm:p-6">
      <header className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {profile.fullName}
          </h2>
          <p className="text-xs font-medium text-[var(--text-secondary)] sm:text-sm">
            {resolveLocalized(profile.headline, locale)}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{profile.location}</span>
          </p>
        </div>

        <a
          href={pdfHref}
          download
          data-testid="resume-download-pdf"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{t('resume.downloadPdf')}</span>
        </a>
      </header>

      <section aria-labelledby="resume-summary-heading" className="space-y-2">
        <h3
          id="resume-summary-heading"
          className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
        >
          {t('resume.summaryHeading')}
        </h3>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {resolveLocalized(profile.summary, locale)}
        </p>
      </section>

      <ResumeEducationSection items={education} />
      <ResumeExperienceSection items={experience} />
      <ResumeSkillsSection groups={skillGroups} />
      <ResumeCertificationsSection items={content.certifications} />

      <section aria-labelledby="resume-langs-heading" className="space-y-2">
        <h3
          id="resume-langs-heading"
          className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
        >
          {t('resume.languagesHeading')}
        </h3>
        <ul className="flex flex-wrap gap-2">
          {profile.languages.map((lang) => (
            <li
              key={lang.name.es}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
            >
              <strong className="font-semibold text-[var(--text-primary)]">
                {resolveLocalized(lang.name, locale)}:
              </strong>{' '}
              {resolveLocalized(lang.level, locale)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
