/**
 * Configuración global del sitio y del nombre del sistema operativo.
 *
 * Este archivo es el único lugar donde se define el nombre del SO ("JuanjoOS"),
 * la URL base y los metadatos generales. Si algún día cambia el nombre o el
 * dominio, basta con editarlo aquí y todo el portafolio se actualiza.
 *
 * Lo usan `src/app/layout.tsx`, el escritorio, la pantalla de arranque y el SEO.
 */

/**
 * Configuración inmutable de identidad del sitio.
 */
export interface SiteConfig {
  /** Nombre visible del sistema operativo del portafolio. */
  readonly osName: string;
  /** Versión actual mostrada en la pantalla de arranque y en Acerca de. */
  readonly version: string;
  /** Nombre del autor para títulos y metadatos base. */
  readonly authorName: string;
  /** Descripción corta por defecto para buscadores y redes sociales. */
  readonly description: string;
  /** URL pública canónica del sitio. */
  readonly url: string;
  /** Idioma por defecto del sitio. */
  readonly defaultLocale: 'es' | 'en';
}

/**
 * Instancia única con la configuración activa del portafolio.
 */
export const SITE_CONFIG: SiteConfig = {
  osName: 'JuanjoOS',
  version: '0.1.0',
  authorName: 'Juan José Jaramillo Mora',
  description:
    'Portafolio interactivo de Juan José Jaramillo Mora — Ingeniería de Sistemas y Computación, programación, datos, DevOps, nube e inteligencia artificial.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  defaultLocale: 'es',
};
