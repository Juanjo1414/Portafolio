'use client';

/**
 * Lleva a `/cv` el tema guardado por el visitante.
 *
 * La página se genera en el servidor, donde no se conoce esa preferencia. Este
 * componente la lee al cargar y no dibuja nada. Sin JavaScript, la hoja de vida
 * se ve igual de completa con el tema por defecto.
 */

import { useEffect } from 'react';
import type { Locale } from '@/core/content/types';
import { BrowserStorage } from '@/infrastructure/storage/browser-storage';
import { useSettingsStore } from '@/stores/settings-store';
import { useAppearance } from '../useAppearance';

/** Propiedades de `CvAppearance`. */
export interface CvAppearanceProps {
  /** Idioma en que se muestra la hoja de vida. */
  locale: Locale;
}

/**
 * Sincroniza el tema guardado y el idioma del documento.
 *
 * @param props  Idioma pedido en la URL.
 * @returns Nada visible.
 */
export function CvAppearance({ locale }: CvAppearanceProps): null {
  const hydrateSettings = useSettingsStore((s) => s.hydrate);

  useEffect(() => {
    hydrateSettings(new BrowserStorage());
  }, [hydrateSettings]);

  // Los lectores de pantalla eligen la voz según el idioma del documento.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useAppearance();
  return null;
}
