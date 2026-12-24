/**
 * Utilidad de renderizado para pruebas de componentes (`src/test/render.tsx`).
 *
 * Envuelve cualquier componente con los proveedores base (`PortfolioContentProvider`
 * y `LocaleProvider`) usando datos sintéticos deterministas de `factories.ts` para
 * que las pruebas de UI nunca dependan del CV real.
 */

import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import type { Locale, PortfolioContent } from '@/core/content/types';
import { LocaleProvider } from '@/shared/i18n/useT';
import { PortfolioContentProvider } from '@/shared/ui/ContentProvider';
import { makePortfolioContent } from './factories';

/** Opciones adicionales aceptadas por `renderWithProviders`. */
export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  /** Contenido sintético personalizado; por defecto usa `makePortfolioContent()`. */
  content?: PortfolioContent;
  /** Idioma inicial del contexto; por defecto `'es'`. */
  locale?: Locale;
}

/**
 * Renderiza un componente React dentro de los proveedores estándar de JuanjoOS.
 *
 * @param ui       Elemento React a montar.
 * @param options  Opciones de contenido, idioma y Testing Library.
 * @returns Resultado estándar de `@testing-library/react`.
 */
export function renderWithProviders(
  ui: ReactElement,
  { content = makePortfolioContent(), locale = 'es', ...options }: RenderWithProvidersOptions = {},
): RenderResult {
  function Wrapper({ children }: { children: ReactNode }): ReactNode {
    return (
      <LocaleProvider locale={locale}>
        <PortfolioContentProvider content={content}>{children}</PortfolioContentProvider>
      </LocaleProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}
