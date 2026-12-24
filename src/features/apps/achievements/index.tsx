'use client';

/**
 * Aplicación "Logros" (`src/features/apps/achievements/`).
 *
 * Muestra el progreso opcional de exploración en JuanjoOS y el XP acumulado a
 * partir del catálogo `ACHIEVEMENTS` (`src/core/achievements/definitions.ts`).
 */

import { CheckCircle2, Lock, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { ACHIEVEMENTS } from '@/core/achievements/definitions';
import { calculateTotalXp } from '@/core/achievements/engine';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { useAchievementsStore } from '@/stores/achievements-store';

/**
 * Componente principal de la app Logros.
 *
 * @returns Panel de XP total y tarjetas de logros desbloqueados/pendientes.
 */
export default function AchievementsApp(): ReactNode {
  const { locale, t } = useT();
  const unlockedIds = useAchievementsStore((s) => s.unlockedIds);
  const unlockedSet = new Set(unlockedIds);
  const totalXp = calculateTotalXp(unlockedIds);
  const maxXp = ACHIEVEMENTS.reduce((sum, item) => sum + item.xp, 0);
  const progressPct = maxXp > 0 ? Math.round((totalXp / maxXp) * 100) : 0;

  return (
    <div
      tabIndex={0}
      aria-label={t('achievements.heading')}
      className="flex h-full flex-col gap-5 overflow-x-hidden overflow-y-auto p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:p-6"
    >
      <header className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              <Trophy className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <span>{t('achievements.heading')}</span>
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{t('achievements.subtitle')}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-active)] bg-[var(--accent-soft)] px-3.5 py-2 text-right">
            <p className="font-mono text-lg font-bold text-[var(--accent)]">
              {totalXp} / {maxXp} XP
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">{t('achievements.xpLabel')}</p>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-bg)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACHIEVEMENTS.map((item) => {
          const isUnlocked = unlockedSet.has(item.id);
          return (
            <article
              key={item.id}
              data-testid={`achievement-${item.id}`}
              className={cn(
                'flex items-start gap-3 rounded-2xl border p-4',
                isUnlocked
                  ? 'border-[var(--border-active)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] opacity-85',
              )}
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-bg)] text-[var(--accent)]">
                {isUnlocked ? (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Lock className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                )}
              </span>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {item.title[locale]}
                  </h3>
                  <span className="shrink-0 font-mono text-xs font-semibold text-[var(--accent)]">
                    +{item.xp} XP
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.description[locale]}
                </p>
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  {isUnlocked ? t('achievements.unlocked') : t('achievements.locked')}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
