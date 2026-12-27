/**
 * Botones que acompañan una respuesta del asistente (`AssistantActions`).
 *
 * El modelo solo sugiere qué abrir: la ventana se abre cuando la persona pulsa
 * el botón, así nunca tapa la respuesta por su cuenta.
 */

import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { getAppById } from '@/config/apps';
import type { AssistantAction } from '@/core/chat/types';
import { getProjectBySlug } from '@/core/content/selectors';
import type { AppId } from '@/core/window-manager/types';
import { useT } from '@/shared/i18n/useT';
import { usePortfolioContent } from '@/shared/ui/ContentProvider';

/** Props de `AssistantActions`. */
export interface AssistantActionsProps {
  /** Acciones ya validadas por `parseAssistantActions`. */
  actions: readonly AssistantAction[];
  /** Abre la aplicación elegida, con sus props si apunta a un proyecto. */
  onOpen: (appId: AppId, props?: Record<string, unknown>) => void;
}

/**
 * Muestra un botón por destino, sin repetir los que se llaman igual.
 *
 * @param props  Acciones sugeridas y función que abre la aplicación.
 * @returns Lista de botones o `null` si no hay destinos válidos.
 */
export function AssistantActions({ actions, onOpen }: AssistantActionsProps): ReactNode {
  const { t } = useT();
  const { projects } = usePortfolioContent();

  const targets = new Map<string, AssistantAction>();
  for (const action of actions) {
    const app = getAppById(action.appId);
    if (!app) continue;
    const slug = action.props?.projectSlug;
    const project = typeof slug === 'string' ? getProjectBySlug(projects, slug) : undefined;
    // Un proyecto que no existe lleva a la sección, no a un detalle inventado.
    const label = project?.title ?? t(app.titleKey);
    if (!targets.has(label)) {
      targets.set(label, project ? action : { type: action.type, appId: action.appId });
    }
  }

  if (targets.size === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2 first:mt-0">
      {[...targets].map(([label, action]) => (
        <button
          key={label}
          type="button"
          onClick={() => onOpen(action.appId, action.props)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)]"
        >
          <span>
            {t('assistant.open')} {label}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
