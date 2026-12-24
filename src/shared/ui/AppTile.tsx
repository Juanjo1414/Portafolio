/**
 * Mosaico de color con el ícono de una app, como en un sistema operativo.
 *
 * Lo usan el escritorio, el dock, el menú Inicio y el móvil, para que cada app se
 * reconozca siempre por el mismo color. Es decorativo: quien lo usa pone el nombre.
 */

import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { AppIcon, type AppIconName } from './AppIcon';

/** Colores disponibles; cada uno tiene su token `--tile-*` en `globals.css`. */
export type TileColor = 'cyan' | 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate';

const SIZE_STYLES = {
  sm: { tile: 'h-10 w-10 rounded-xl', icon: 'h-5 w-5' },
  md: { tile: 'h-13 w-13 rounded-2xl', icon: 'h-6 w-6' },
  lg: { tile: 'h-16 w-16 rounded-[1.25rem]', icon: 'h-8 w-8' },
} as const;

/** Propiedades de `AppTile`. */
export interface AppTileProps {
  icon: AppIconName;
  color: TileColor;
  /** Tamaño del mosaico (`sm` 40 px, `md` 52 px, `lg` 64 px). */
  size?: keyof typeof SIZE_STYLES;
  className?: string;
}

/**
 * Dibuja el mosaico con degradado y el ícono en blanco.
 *
 * @param props  Ícono, color, tamaño y clases opcionales.
 * @returns Elemento decorativo.
 */
export function AppTile({ icon, color, size = 'md', className }: AppTileProps): ReactNode {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'app-tile flex shrink-0 items-center justify-center',
        SIZE_STYLES[size].tile,
        className,
      )}
      style={{ '--tile': `var(--tile-${color})` } as React.CSSProperties}
    >
      <AppIcon name={icon} className={SIZE_STYLES[size].icon} />
    </span>
  );
}
