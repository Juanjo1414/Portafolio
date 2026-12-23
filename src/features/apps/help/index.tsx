'use client';

/**
 * Punto de entrada de la aplicación "Ayuda" (`src/features/apps/help/`).
 *
 * En la Fase 4 (`F4-T8`) mostrará las preguntas frecuentes de `content/site-guide.json`,
 * la opción para repetir el recorrido guiado y el botón "Restablecer escritorio".
 */

import type { ReactNode } from 'react';
import { AppPlaceholder } from '@/shared/ui/AppPlaceholder';

/**
 * Componente principal de la app Ayuda.
 *
 * @returns Vista de la aplicación dentro de su ventana.
 */
export default function HelpApp(): ReactNode {
  return (
    <AppPlaceholder
      titleKey="apps.help.title"
      icon="help"
      description="Guía rápida en lenguaje cotidiano para navegar JuanjoOS, manejar ventanas y acceder a la hoja de vida."
    />
  );
}
