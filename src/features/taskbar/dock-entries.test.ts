/**
 * Pruebas de la composición del dock.
 */

import { describe, expect, it } from 'vitest';
import type { WindowState } from '@/core/window-manager/types';
import { buildDockEntries } from './dock-entries';

const openWindow = (appId: WindowState['appId']): WindowState =>
  ({ id: `win-${appId}`, appId }) as WindowState;

describe('buildDockEntries', () => {
  it('muestra las apps ancladas como accesos cuando no hay ventanas', () => {
    expect(buildDockEntries(['about', 'projects'], [])).toEqual([
      { kind: 'launcher', appId: 'about' },
      { kind: 'launcher', appId: 'projects' },
    ]);
  });

  it('mantiene la app anclada en su sitio al abrirla y añade el resto al final', () => {
    const entries = buildDockEntries(
      ['about', 'projects'],
      [openWindow('terminal'), openWindow('about')],
    );

    expect(entries.map((entry) => [entry.kind, entry.appId])).toEqual([
      ['window', 'about'],
      ['launcher', 'projects'],
      ['window', 'terminal'],
    ]);
  });
});
