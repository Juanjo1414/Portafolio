/**
 * Página principal de JuanjoOS (`/`).
 *
 * Actúa como *composition root* en el servidor: carga y valida todo el contenido
 * desde `content/*.json` mediante `JsonContentRepository` y lo entrega al shell
 * interactivo `OsRoot`. Ningún componente cliente lee del disco ni tiene texto
 * del CV escrito a mano.
 */

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { contentRepository } from '@/infrastructure/content/json-content-repository';
import { OsRoot } from './OsRoot';

/** Evita que `/?skip=1` y otros parámetros cuenten como páginas distintas en los buscadores. */
export const metadata: Metadata = { alternates: { canonical: '/' } };

/**
 * Punto de entrada de la ruta raíz del portafolio.
 *
 * @returns El sistema operativo interactivo alimentado desde `content/`.
 */
export default function HomePage(): ReactNode {
  const repository = contentRepository;
  const content = repository.getAll();

  return <OsRoot content={content} />;
}
