'use client';

/**
 * Punto de entrada de la aplicación "Contacto" (`src/features/apps/contact/`).
 *
 * En la Fase 3 (`F3-T4`) permitirá copiar el correo con un clic, abrir LinkedIn
 * y GitHub, y usar `mailto:` como respaldo accesible.
 */

import type { ReactNode } from 'react';
import { AppPlaceholder } from '@/shared/ui/AppPlaceholder';

/**
 * Componente principal de la app Contacto.
 *
 * @returns Vista de la aplicación dentro de su ventana.
 */
export default function ContactApp(): ReactNode {
  return (
    <AppPlaceholder
      titleKey="apps.contact.title"
      icon="contact"
      description="Canales directos de contacto (correo con copia rápida, GitHub y LinkedIn) sin intermediarios."
    />
  );
}
