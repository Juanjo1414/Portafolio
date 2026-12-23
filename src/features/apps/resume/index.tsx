'use client';

/**
 * Punto de entrada de la aplicación "Hoja de vida" (`src/features/apps/resume/`).
 *
 * En la Fase 3 (`F3-T3`) mostrará experiencia, educación, habilidades,
 * certificaciones y descarga del CV en PDF desde `content/`.
 */

import type { ReactNode } from 'react';
import { AppPlaceholder } from '@/shared/ui/AppPlaceholder';

/**
 * Componente principal de la app Hoja de vida.
 *
 * @returns Vista de la aplicación dentro de su ventana.
 */
export default function ResumeApp(): ReactNode {
  return (
    <AppPlaceholder
      titleKey="apps.resume.title"
      icon="resume"
      description="Consulta la trayectoria académica, experiencia, habilidades técnicas, certificaciones y descarga del CV en formato PDF."
    />
  );
}
