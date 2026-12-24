'use client';

/**
 * Centro de notificaciones emergentes (toasts) de JuanjoOS (`NotificationCenter.tsx`).
 *
 * Renderiza avisos discretos y accesibles (`aria-live="polite"`) en la esquina
 * superior derecha con autocierre programado y botón explícito para cerrar.
 */

import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { useT } from '@/shared/i18n/useT';
import { type NotificationItem, useNotificationsStore } from '@/stores/notifications-store';

function ToastCard({
  item,
  onDismiss,
}: {
  item: NotificationItem;
  onDismiss: (id: string) => void;
}): ReactNode {
  const { t } = useT();

  useEffect(() => {
    if (item.durationMs <= 0) return;
    const timer = window.setTimeout(() => onDismiss(item.id), item.durationMs);
    return () => window.clearTimeout(timer);
  }, [item.durationMs, item.id, onDismiss]);

  const icon =
    item.tone === 'success' ? (
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
    ) : item.tone === 'warning' ? (
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
    ) : (
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
    );

  return (
    <div
      role="status"
      data-testid="notification-toast"
      className="pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border border-[var(--border-active)] bg-[var(--surface-window)] p-3.5 shadow-[var(--shadow-window)] backdrop-blur-xl"
    >
      {icon}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
        {item.body && (
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{item.body}</p>
        )}
      </div>
      <button
        type="button"
        aria-label={t('notifications.close')}
        onClick={() => onDismiss(item.id)}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Contenedor fijo que muestra las notificaciones activas en pantalla.
 *
 * @returns Región `aria-live="polite"` con la pila de toasts activos.
 */
export function NotificationCenter(): ReactNode {
  const { t } = useT();
  const items = useNotificationsStore((s) => s.items);
  const dismiss = useNotificationsStore((s) => s.dismiss);

  if (items.length === 0) {
    return null;
  }

  return (
    <aside
      aria-label={t('notifications.regionLabel')}
      aria-live="polite"
      className="pointer-events-none fixed top-4 right-4 z-50 flex flex-col gap-2.5"
    >
      {items.map((item) => (
        <ToastCard key={item.id} item={item} onDismiss={dismiss} />
      ))}
    </aside>
  );
}
