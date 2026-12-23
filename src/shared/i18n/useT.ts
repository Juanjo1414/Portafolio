'use client';

/**
 * Contexto y hook ligero de internacionalización (`useT`).
 *
 * Permite resolver textos de interfaz según el idioma activo sin acoplar
 * `src/shared/` a `src/stores/`. El *composition root* (`src/app/`) provee el
 * idioma actual a través de `LocaleProvider`.
 */

import { createContext, createElement, type ReactNode, useContext } from 'react';
import type { Locale } from '@/core/content/types';
import { EN_MESSAGES } from './en';
import { ES_MESSAGES, type TranslationKey } from './es';

const LocaleContext = createContext<Locale>('es');

/**
 * Traduce una clave de interfaz para el idioma indicado de forma pura.
 *
 * @param key     Clave tipada del diccionario de interfaz.
 * @param locale  Idioma destino (`es` o `en`).
 * @returns Texto localizado listo para mostrar.
 */
export function translate(key: TranslationKey, locale: Locale = 'es'): string {
  if (locale === 'en') {
    return EN_MESSAGES[key] ?? ES_MESSAGES[key];
  }
  return ES_MESSAGES[key];
}

/**
 * Proveedor del idioma activo para toda la jerarquía de componentes.
 *
 * @param props  Idioma activo y contenido hijo.
 * @returns Contexto de idioma aplicado a sus descendientes.
 */
export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}): ReactNode {
  return createElement(LocaleContext.Provider, { value: locale }, children);
}

/**
 * Hook que devuelve el idioma activo y la función traductora `t(key)`.
 *
 * @returns Objeto con `locale` y `t`.
 */
export function useT(): { locale: Locale; t: (key: TranslationKey) => string } {
  const locale = useContext(LocaleContext);
  return {
    locale,
    t: (key: TranslationKey) => translate(key, locale),
  };
}
