'use client';

/**
 * Aplicación "Contacto" (`src/features/apps/contact/`).
 *
 * Muestra los canales de contacto obtenidos exclusivamente desde `content/profile.json`:
 * correo con botón de copia rápida al portapapeles (con anuncio accesible `aria-live`),
 * respaldo `mailto:` universal y tarjetas de GitHub, LinkedIn y sitio web opcional con
 * `rel="noopener noreferrer"`.
 */

import { Briefcase, Check, Code2, Copy, ExternalLink, Globe, Mail, MapPin } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { resolveLocalized } from '@/core/content/selectors';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';

type CopyStatus = 'idle' | 'copied' | 'error';

/**
 * Componente principal de la app Contacto.
 *
 * @returns Panel de canales directos de comunicación sin formularios bloqueantes.
 */
export default function ContactApp(): ReactNode {
  const { locale, t } = useT();
  const { profile } = usePortfolioContent();
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 3000);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const handleCopyEmail = async (): Promise<void> => {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API no disponible');
      }
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  };

  const socialLinks: Array<{
    id: string;
    label: string;
    href: string;
    icon: ReactNode;
  }> = [
    {
      id: 'linkedin',
      label: t('contact.linkedinLabel'),
      href: profile.links.linkedin,
      icon: <Briefcase className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />,
    },
    {
      id: 'github',
      label: t('contact.githubLabel'),
      href: profile.links.github,
      icon: <Code2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />,
    },
    ...(profile.links.website
      ? [
          {
            id: 'website',
            label: t('contact.websiteLabel'),
            href: profile.links.website,
            icon: <Globe className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />,
          },
        ]
      : []),
  ];

  return (
    <div className="flex h-full flex-col gap-5 overflow-x-hidden overflow-y-auto p-5 sm:p-6">
      <header className="space-y-1.5">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          {t('contact.heading')}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {t('contact.subtitle')}
        </p>
        <p className="inline-flex items-center gap-1.5 pt-1 text-xs text-[var(--text-muted)]">
          <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>{profile.location}</span>
        </p>
      </header>

      <section
        aria-labelledby="contact-email-heading"
        className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5"
      >
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
          <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <h3 id="contact-email-heading">{t('contact.emailLabel')}</h3>
        </div>

        <p className="font-mono text-sm font-semibold break-all text-[var(--text-primary)] sm:text-base">
          {profile.email}
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
          >
            {copyStatus === 'copied' ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {copyStatus === 'copied' ? t('contact.copiedEmail') : t('contact.copyEmail')}
            </span>
          </button>

          <a
            href={`mailto:${profile.email}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-bg)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
          >
            <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{t('contact.sendEmail')}</span>
          </a>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="min-h-4 text-xs text-[var(--text-secondary)]"
        >
          {copyStatus === 'copied' && t('contact.copiedEmail')}
          {copyStatus === 'error' && t('contact.copyError')}
        </p>
      </section>

      <section aria-labelledby="contact-links-heading" className="space-y-3">
        <h3
          id="contact-links-heading"
          className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase"
        >
          {t('contact.linksHeading')}
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {socialLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-3 transition-colors hover:border-[var(--accent)]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)]">
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <span className="block truncate text-xs text-[var(--text-muted)]">
                    {t('contact.openExternal')}
                  </span>
                </span>
              </span>
              <ExternalLink
                className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </section>

      {profile.availability.note && (
        <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {resolveLocalized(profile.availability.note, locale)}
        </p>
      )}
    </div>
  );
}
