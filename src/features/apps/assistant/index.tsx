'use client';

/**
 * Punto de entrada de la aplicación "Asistente IA" (`src/features/apps/assistant/`).
 *
 * En la Fase 6 (`F6-T5`) se conectará al Route Handler `/api/chat` con streaming,
 * preguntas sugeridas, protección contra abuso y datos generados desde `content/`.
 */

import type { ReactNode } from 'react';
import { AppPlaceholder } from '@/shared/ui/AppPlaceholder';

/**
 * Componente principal de la app Asistente IA.
 *
 * @returns Vista de la aplicación dentro de su ventana.
 */
export default function AssistantApp(): ReactNode {
  return (
    <AppPlaceholder
      titleKey="apps.assistant.title"
      icon="assistant"
      description="Asistente conversacional que responderá preguntas sobre la trayectoria, proyectos y uso de este portafolio."
    />
  );
}
