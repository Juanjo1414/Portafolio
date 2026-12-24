/**
 * Layout raíz de Next.js (App Router).
 *
 * Carga las fuentes tipográficas con `next/font` para evitar saltos visuales,
 * declara metadatos Open Graph / Twitter desde `SITE_CONFIG`, inyecta datos
 * estructurados JSON-LD (`Person`) generados desde `content/profile.json` y
 * aplica los estilos globales.
 */

import type { Metadata, Viewport } from 'next';
import { Big_Shoulders, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { contentRepository } from '@/infrastructure/content/json-content-repository';
import './globals.css';

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

/** Letra alta y angosta, como una torre: la usan el nombre y la hora sobre el valle. */
const displayFont = Big_Shoulders({
  subsets: ['latin'],
  weight: '900',
  variable: '--font-big-shoulders',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

/** Título de la pestaña: primero el nombre, que es lo que se alcanza a leer. */
const SITE_TITLE = `${SITE_CONFIG.authorName} | ${SITE_CONFIG.tagline} · ${SITE_CONFIG.osName}`;

/**
 * Metadatos SEO y sociales base del documento HTML generados desde la configuración central.
 */
export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_CONFIG.osName}`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.osName,
    title: SITE_TITLE,
    description: SITE_CONFIG.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_CONFIG.description,
  },
};

/**
 * Configuración del viewport para asegurar soporte correcto en pantallas móviles
 * con muescas (`viewport-fit=cover`).
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#070b14',
};

/**
 * Construye el JSON-LD `Person` escapando `<` para evitar rupturas de `<script>`.
 *
 * @returns Cadena JSON segura lista para `application/ld+json`.
 */
function buildPersonJsonLd(): string {
  const profile = contentRepository.getProfile();
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    jobTitle: profile.headline.es,
    url: SITE_CONFIG.url,
    sameAs: [
      profile.links.github,
      profile.links.linkedin,
      ...(profile.links.website ? [profile.links.website] : []),
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: profile.location,
    },
  };
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

/**
 * Componente raíz que envuelve todas las páginas de la aplicación.
 *
 * @param props  Propiedades estándar de layout de Next.js con el contenido hijo.
 * @returns El documento HTML principal con idioma, fuentes y JSON-LD configurados.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode {
  return (
    <html
      lang={SITE_CONFIG.defaultLocale}
      className={`${sansFont.variable} ${monoFont.variable} ${displayFont.variable}`}
    >
      <body className="min-h-dvh antialiased selection:bg-sky-400/30 selection:text-slate-100">
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: buildPersonJsonLd() }}
        />
      </body>
    </html>
  );
}
