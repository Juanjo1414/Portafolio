'use client';

/**
 * Marco visual y accesible de una ventana del escritorio (`WindowFrame`).
 *
 * Solo se encarga de pintar la ventana, su barra de título, sus controles
 * accesibles (Minimizar, Agrandar/Tamaño normal y Cerrar) y conectar los gestos
 * de arrastre (`useDraggable`) y redimensionamiento (`useResizable`). No contiene
 * reglas de negocio: todo cambio de estado se delega por callbacks al store.
 */

import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { motion } from 'motion/react';
import { type ReactNode, useEffect, useId, useRef } from 'react';
import { DEFAULT_TASKBAR_HEIGHT } from '@/core/window-manager/layout';
import type { Position, Size, WindowState } from '@/core/window-manager/types';
import { useDraggable } from '@/shared/hooks/useDraggable';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { useResizable } from '@/shared/hooks/useResizable';
import { useT } from '@/shared/i18n/useT';
import { cn } from '@/shared/lib/cn';
import { AppIcon, type AppIconName } from '@/shared/ui/AppIcon';

/** Propiedades recibidas por `WindowFrame`. */
export interface WindowFrameProps {
  /** Estado geométrico y de visibilidad de esta ventana. */
  win: WindowState;
  /** Ícono de la aplicación mostrado junto al título. */
  icon: AppIconName;
  /** Indica si esta ventana tiene actualmente el foco superior. */
  isFocused: boolean;
  /** Desactiva la animación si el usuario eligió reducir movimiento en Configuración. */
  disableMotion?: boolean;
  /** Oculta el tirador de redimensionamiento y amplía controles táctiles (modo tablet). */
  disableResize?: boolean;
  /** Callback para traer esta ventana al frente. */
  onFocus: () => void;
  /** Callback para minimizar la ventana hacia la barra de tareas. */
  onMinimize: () => void;
  /** Callback para alternar entre maximizada y tamaño normal. */
  onToggleMaximize: () => void;
  /** Callback para cerrar la ventana. */
  onClose: () => void;
  /** Callback invocado durante el arrastre de la barra de título. */
  onMove: (position: Position) => void;
  /** Callback invocado durante el redimensionamiento desde la esquina. */
  onResize: (size: Size) => void;
  /** Contenido interno de la aplicación montada dentro de la ventana. */
  children: ReactNode;
}

/** Las ventanas suben desde el dock al abrirse y vuelven a él al cerrarse o minimizarse. */
const WINDOW_ENTER = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 } as const;
const WINDOW_EXIT = { duration: 0.15, ease: [0.4, 0, 1, 1] } as const;
const WINDOW_SHOWN = { opacity: 1, scale: 1, y: 0 } as const;
const WINDOW_HIDDEN = { opacity: 0, scale: 0.9, y: 70 } as const;

/**
 * Contenedor visual no modal (`role="dialog"`) de una ventana de JuanjoOS.
 *
 * @param props  Estado de ventana, callbacks de control y contenido hijo.
 * @returns Ventana interactiva, arrastrable, redimensionable y operable por teclado.
 */
export function WindowFrame({
  win,
  icon,
  isFocused,
  disableMotion = false,
  disableResize = false,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onMove,
  onResize,
  children,
}: WindowFrameProps): ReactNode {
  const { t } = useT();
  const titleId = useId();
  const dialogRef = useRef<HTMLElement | null>(null);
  const systemReducedMotion = useReducedMotion();
  const noMotion = disableMotion || systemReducedMotion;
  const isMinimized = win.status === 'minimized';
  // Al minimizar conserva su tamaño, para que no cambie de forma mientras se oculta.
  const isMaximized = (isMinimized ? win.restoreStatus : win.status) === 'maximized';

  const { onPointerDown: handleDragPointerDown } = useDraggable({
    position: win.position,
    disabled: isMaximized,
    onDragStart: onFocus,
    onDrag: onMove,
  });

  const { onPointerDown: handleResizePointerDown } = useResizable({
    size: win.size,
    disabled: isMaximized || disableResize,
    onResizeStart: onFocus,
    onResize,
  });

  // Al abrir o restaurar una ventana, movemos el foco de teclado a su contenedor para lectores de pantalla.
  useEffect(() => {
    if (!isMinimized) dialogRef.current?.focus({ preventScroll: true });
  }, [isMinimized]);

  // Minimizada deja de verse y de recibir foco, pero espera a que termine la animación de salida.
  const minimizedStyle = isMinimized
    ? {
        visibility: 'hidden' as const,
        transition: noMotion ? 'none' : `visibility 0s ${WINDOW_EXIT.duration}s`,
      }
    : {};

  const frameStyle = isMaximized
    ? {
        left: 0,
        top: 0,
        width: '100%',
        height: `calc(100dvh - ${DEFAULT_TASKBAR_HEIGHT}px)`,
        zIndex: win.zIndex,
      }
    : {
        left: win.position.x,
        top: win.position.y,
        width: win.size.width,
        height: win.size.height,
        zIndex: win.zIndex,
      };

  const maximizeLabel = isMaximized ? t('window.restore') : t('window.maximize');

  return (
    <motion.section
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-testid={`window-${win.appId}`}
      data-window-status={win.status}
      onPointerDown={onFocus}
      initial={noMotion ? false : { opacity: 0, scale: 0.86, y: 90 }}
      inert={isMinimized}
      animate={isMinimized ? WINDOW_HIDDEN : WINDOW_SHOWN}
      exit={noMotion ? undefined : { ...WINDOW_HIDDEN, transition: WINDOW_EXIT }}
      transition={noMotion ? { duration: 0 } : isMinimized ? WINDOW_EXIT : WINDOW_ENTER}
      style={{ ...frameStyle, ...minimizedStyle }}
      className={cn(
        'pointer-events-auto absolute flex flex-col overflow-hidden border bg-[var(--surface-window)] shadow-[var(--shadow-window)] backdrop-blur-xl transition-shadow',
        isMaximized ? 'rounded-none' : 'rounded-[var(--radius-window)]',
        isFocused
          ? 'border-[var(--border-active)] ring-1 ring-[var(--accent-ring)]'
          : 'border-[var(--border-subtle)] opacity-95',
      )}
    >
      <header
        data-testid={`window-titlebar-${win.appId}`}
        onPointerDown={handleDragPointerDown}
        onDoubleClick={onToggleMaximize}
        className={cn(
          'flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-titlebar)] px-3.5 select-none',
          isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing',
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <AppIcon name={icon} className="h-4 w-4" />
          </span>
          <h2
            id={titleId}
            className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)]"
          >
            {win.title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1.5" data-no-drag="true">
          <button
            type="button"
            title={t('window.minimize')}
            aria-label={`${t('window.minimize')} ${win.title}`}
            onClick={onMinimize}
            className={cn(
              'flex items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
              disableResize ? 'h-11 w-11' : 'h-9 w-9',
            )}
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            title={maximizeLabel}
            aria-label={`${maximizeLabel} ${win.title}`}
            onClick={onToggleMaximize}
            className={cn(
              'flex items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
              disableResize ? 'h-11 w-11' : 'h-9 w-9',
            )}
          >
            {isMaximized ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            title={t('window.close')}
            aria-label={`${t('window.close')} ${win.title}`}
            onClick={onClose}
            className={cn(
              'flex items-center justify-center rounded-lg bg-rose-500/12 text-rose-400 transition-colors hover:bg-rose-500 hover:text-white',
              disableResize ? 'h-11 w-11' : 'h-9 w-9',
            )}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1 overflow-auto bg-[var(--surface-window-body)]">
        {children}
      </div>

      {!isMaximized && !disableResize && (
        <div
          role="presentation"
          title={t('window.resizeHint')}
          data-testid={`window-resize-${win.appId}`}
          onPointerDown={handleResizePointerDown}
          className="absolute right-0 bottom-0 h-5 w-5 cursor-nwse-resize touch-none"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1.5 bottom-1.5 h-2.5 w-2.5 rounded-br border-r-2 border-b-2 border-[var(--text-muted)] opacity-60"
          />
        </div>
      )}
    </motion.section>
  );
}
