/**
 * Vista provisional reutilizable para apps cuya interfaz completa llega en Fases 3–6.
 *
 * Mantiene limpio el principio DRY durante la Fase 2 mientras validamos la
 * carga perezosa, las ventanas, la barra de tareas y el escritorio interactivo.
 */

import type { ReactNode } from 'react';
import type { TranslationKey } from '@/shared/i18n/es';
import { useT } from '@/shared/i18n/useT';
import { AppIcon, type AppIconName } from './AppIcon';

/** Propiedades de la tarjeta provisional de una aplicación. */
export interface AppPlaceholderProps {
  /** Clave i18n del título de la aplicación. */
  titleKey: TranslationKey;
  /** Ícono representativo de la app. */
  icon: AppIconName;
  /** Descripción breve orientada al visitante. */
  description: string;
}

/**
 * Muestra una pantalla provisional clara y sin callejones sin salida mientras
 * se construye la vista definitiva de cada app en las siguientes fases.
 *
 * @param props  Título, ícono y descripción de la app.
 * @returns Vista provisional limpia y accesible.
 */
export function AppPlaceholder({ titleKey, icon, description }: AppPlaceholderProps): ReactNode {
  const { t } = useT();

  return (
    <div className="flex h-full flex-col items-start justify-center gap-4 p-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs text-[var(--accent)]">
        <AppIcon name={icon} className="h-3.5 w-3.5" />
        <span>{t('desktop.placeholderBadge')}</span>
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        {t(titleKey)}
      </h2>
      <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>
      <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
        {t('desktop.placeholderHint')}
      </p>
    </div>
  );
}
