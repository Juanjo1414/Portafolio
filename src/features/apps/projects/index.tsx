'use client';

/**
 * Punto de entrada de la aplicación "Proyectos" (`src/features/apps/projects/`).
 *
 * Conectada al registro de apps con carga perezosa; en la Fase 3 (`F3-T2`)
 * incorporará galería, filtros por tecnología, buscador y vista de detalle.
 */

import type { ReactNode } from 'react';
import { AppPlaceholder } from '@/shared/ui/AppPlaceholder';

/**
 * Componente principal de la app Proyectos.
 *
 * @returns Vista de la aplicación dentro de su ventana.
 */
export default function ProjectsApp(): ReactNode {
  return (
    <AppPlaceholder
      titleKey="apps.projects.title"
      icon="projects"
      description="Explora los proyectos de software, datos, automatización, nube e inteligencia artificial cargados desde content/projects.json."
    />
  );
}
