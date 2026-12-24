'use client';

/**
 * Hook que determina el shell activo (`mobile`, `tablet` o `desktop`) en cliente.
 *
 * Devuelve `null` durante el SSR y el primer render de hidratación para que el
 * servidor y el cliente coincidan exactamente. Una vez montado en el navegador,
 * combina las consultas de ancho y `pointer: coarse` mediante `resolveShellMode`.
 */

import { useSyncExternalStore } from 'react';
import {
  MOBILE_MAX_WIDTH,
  resolveShellMode,
  type ShellMode,
  TABLET_MAX_WIDTH,
} from '@/core/window-manager/shell-mode';
import { useMediaQuery } from './useMediaQuery';

const NOOP_SUBSCRIBE = (): (() => void) => () => undefined;

/**
 * Devuelve el modo de interfaz efectivo tras la hidratación, o `null` mientras
 * aún no se monta en el cliente.
 *
 * @returns `'mobile'`, `'tablet'`, `'desktop'` o `null` antes de hidratar.
 */
export function useShellMode(): ShellMode | null {
  const isClient = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => true,
    () => false,
  );
  const isMobileWidth = useMediaQuery(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
  const isTabletWidth = useMediaQuery(`(max-width: ${TABLET_MAX_WIDTH}px)`);
  const isCoarsePointer = useMediaQuery('(pointer: coarse)');
  const isTabletTouchBoundary = useMediaQuery('(max-width: 1024px)');

  if (!isClient) {
    return null;
  }

  let representativeWidth = 1440;
  if (isMobileWidth) {
    representativeWidth = MOBILE_MAX_WIDTH;
  } else if (isTabletWidth) {
    representativeWidth = TABLET_MAX_WIDTH;
  } else if (isTabletTouchBoundary) {
    representativeWidth = 1024;
  }

  return resolveShellMode(representativeWidth, isCoarsePointer);
}
