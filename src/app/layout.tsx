/**
 * Layout raíz de Next.js (App Router).
 *
 * Carga las fuentes tipográficas con `next/font` para evitar saltos visuales,
 * declara metadatos Open Graph / Twitter desde `SITE_CONFIG`, inyecta datos
 * estructurados JSON-LD (`Person`) generados desde `content/profile.json` y
 * aplica los estilos globales.
 */

import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { JsonContentRepository } from '@/infrastructure/content/json-content-repository';
import './globals.css';

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

/**
 * Metadatos SEO y sociales base del documento HTML generados desde la configuración central.
 */
export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.osName} · ${SITE_CONFIG.authorName}`,
    template: `%s · ${SITE_CONFIG.osName}`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.osName,
    title: `${SITE_CONFIG.osName} · ${SITE_CONFIG.authorName}`,
    description: SITE_CONFIG.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_CONFIG.osName} · ${SITE_CONFIG.authorName}`,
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
  const profile = new JsonContentRepository().getProfile();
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
    <html lang={SITE_CONFIG.defaultLocale} className={`${sansFont.variable} ${monoFont.variable}`}>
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
