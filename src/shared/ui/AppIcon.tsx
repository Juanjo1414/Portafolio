/**
 * Mapeo centralizado de íconos vectoriales de las aplicaciones de JuanjoOS.
 *
 * Evita importar íconos dispersos en el registro o repetir estilos de color por
 * app. Cada ícono lleva `aria-hidden="true"` porque siempre acompaña a una
 * etiqueta visible o un `aria-label` explícito.
 */

import {
  FileText,
  FolderKanban,
  HelpCircle,
  Mail,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Trophy,
  UserRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/** Nombres de ícono disponibles para las aplicaciones registradas. */
export type AppIconName =
  | 'user'
  | 'projects'
  | 'resume'
  | 'contact'
  | 'assistant'
  | 'help'
  | 'settings'
  | 'terminal'
  | 'achievements';

/** Propiedades de renderizado de un ícono de aplicación. */
export interface AppIconProps {
  /** Identificador del ícono a renderizar. */
  name: AppIconName;
  /** Clases CSS opcionales para tamaño o color. */
  className?: string;
}

/**
 * Renderiza el ícono vectorial correspondiente a una app de JuanjoOS.
 *
 * @param props  Nombre del ícono y clases opcionales.
 * @returns Elemento SVG accesible (decorativo).
 */
export function AppIcon({ name, className }: AppIconProps): ReactNode {
  const iconClass = cn('h-5 w-5 shrink-0', className);
  const commonProps = { className: iconClass, 'aria-hidden': true as const, strokeWidth: 1.9 };

  switch (name) {
    case 'user':
      return <UserRound {...commonProps} />;
    case 'projects':
      return <FolderKanban {...commonProps} />;
    case 'resume':
      return <FileText {...commonProps} />;
    case 'contact':
      return <Mail {...commonProps} />;
    case 'assistant':
      return <Sparkles {...commonProps} />;
    case 'help':
      return <HelpCircle {...commonProps} />;
    case 'settings':
      return <SlidersHorizontal {...commonProps} />;
    case 'terminal':
      return <Terminal {...commonProps} />;
    case 'achievements':
      return <Trophy {...commonProps} />;
  }
}
