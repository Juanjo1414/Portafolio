/**
 * Decide qué botones muestra el dock: las apps ancladas y las ventanas abiertas.
 *
 * Lo usa `Taskbar`. Una app anclada conserva su sitio esté abierta o cerrada,
 * para que nada cambie de lugar bajo el cursor.
 */

import type { AppId, WindowState } from '@/core/window-manager/types';

/** Un botón del dock: una app sin abrir o una ventana abierta. */
export type DockEntry =
  { kind: 'launcher'; appId: AppId } | { kind: 'window'; appId: AppId; window: WindowState };

/**
 * Combina las apps ancladas con las ventanas abiertas.
 *
 * @param pinnedIds  Apps ancladas, en su orden.
 * @param windows    Ventanas abiertas.
 * @returns Primero las ancladas y después el resto de ventanas.
 */
export function buildDockEntries(
  pinnedIds: readonly AppId[],
  windows: readonly WindowState[],
): DockEntry[] {
  const toEntry = (window: WindowState): DockEntry => ({
    kind: 'window',
    appId: window.appId,
    window,
  });

  const pinned = pinnedIds.flatMap((appId): DockEntry[] => {
    const open = windows.filter((window) => window.appId === appId);
    return open.length > 0 ? open.map(toEntry) : [{ kind: 'launcher', appId }];
  });
  const others = windows.filter((window) => !pinnedIds.includes(window.appId)).map(toEntry);

  return [...pinned, ...others];
}
