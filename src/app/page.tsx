/**
 * Página principal de JuanjoOS (`/`).
 *
 * Actúa como *composition root* en el servidor: carga y valida todo el contenido
 * desde `content/*.json` mediante `JsonContentRepository` y lo entrega al shell
 * interactivo `OsRoot`. Ningún componente cliente lee del disco ni tiene texto
 * del CV escrito a mano.
 */

import type { ReactNode } from 'react';
import { JsonContentRepository } from '@/infrastructure/content/json-content-repository';
import { OsRoot } from './OsRoot';

/**
 * Punto de entrada de la ruta raíz del portafolio.
 *
 * @returns El sistema operativo interactivo alimentado desde `content/`.
 */
export default function HomePage(): ReactNode {
  const repository = new JsonContentRepository();
  const content = repository.getAll();

  return <OsRoot content={content} />;
}
