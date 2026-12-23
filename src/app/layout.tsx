/**
 * Layout raíz de Next.js (App Router).
 *
 * Carga las fuentes tipográficas con `next/font` para evitar saltos visuales,
 * declara los metadatos base desde `SITE_CONFIG` e inyecta los estilos globales.
 * Todas las rutas (`/`, `/cv`) heredan este envoltorio.
 */

import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';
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
 * Metadatos base del documento HTML generados desde la configuración central.
 */
export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.osName} · ${SITE_CONFIG.authorName}`,
    template: `%s · ${SITE_CONFIG.osName}`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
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
 * Componente raíz que envuelve todas las páginas de la aplicación.
 *
 * @param props  Propiedades estándar de layout de Next.js con el contenido hijo.
 * @returns El documento HTML principal con idioma y fuentes configuradas.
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
      </body>
    </html>
  );
}
