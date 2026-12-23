'use client';

/**
 * Punto de entrada de la aplicación "Sobre mí" (`src/features/apps/about/`).
 *
 * En la Fase 2 presenta la vista base conectada al registro con carga perezosa;
 * en la Fase 3 (`F3-T1`) mostrará el perfil completo, áreas de enfoque y accesos directos.
 */

import type { ReactNode } from 'react';
import { AppPlaceholder } from '@/shared/ui/AppPlaceholder';

/**
 * Componente principal de la app Sobre mí.
 *
 * @returns Vista de la aplicación dentro de su ventana.
 */
export default function AboutApp(): ReactNode {
  return (
    <AppPlaceholder
      titleKey="apps.about.title"
      icon="user"
      description="Aquí conocerás la formación, áreas de enfoque en programación, datos, DevOps, nube e IA, y disponibilidad profesional."
    />
  );
}
