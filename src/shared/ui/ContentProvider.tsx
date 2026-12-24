'use client';

/**
 * Contexto React que entrega el contenido validado del portafolio a las apps.
 *
 * Los datos se cargan y validan en el servidor (`src/app/page.tsx`) mediante
 * `JsonContentRepository` y se pasan al cliente a través de este proveedor.
 * Así ningún componente de UI lee archivos del disco ni contiene texto del CV
 * escrito a mano (`AGENTS.md`, sección 4).
 */

import { createContext, type ReactNode, useContext } from 'react';
import type { PortfolioContent } from '@/core/content/types';

const ContentContext = createContext<PortfolioContent | null>(null);

/**
 * Proveedor del contenido validado para el árbol de componentes cliente.
 *
 * @param props  Contenido completo del portafolio e hijos.
 * @returns Contexto React con los datos del CV y proyectos.
 */
export function PortfolioContentProvider({
  content,
  children,
}: {
  content: PortfolioContent;
  children: ReactNode;
}): ReactNode {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

/**
 * Hook para consumir el contenido validado desde cualquier app o componente UI.
 *
 * @returns Objeto `PortfolioContent` validado con Zod.
 */
export function usePortfolioContent(): PortfolioContent {
  const content = useContext(ContentContext);
  if (!content) {
    throw new Error('usePortfolioContent debe usarse dentro de un <PortfolioContentProvider>.');
  }
  return content;
}
