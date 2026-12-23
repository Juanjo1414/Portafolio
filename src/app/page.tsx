/**
 * Página principal de JuanjoOS (`/`).
 *
 * En esta fase fundacional (F0-T1) renderiza la pantalla inicial base que valida
 * que el App Router, los tokens de diseño y Tailwind CSS funcionan correctamente.
 * A partir de la Fase 2 aquí se montará el shell completo del sistema operativo.
 */

import type { ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';

/**
 * Punto de entrada de la ruta raíz del portafolio.
 *
 * @returns La vista inicial de verificación de JuanjoOS.
 */
export default function HomePage(): ReactNode {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.16),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(16,185,129,0.12),transparent_45%)]"
      />
      <section className="relative z-10 max-w-xl rounded-2xl border border-slate-700/60 bg-slate-900/75 p-8 text-center shadow-2xl backdrop-blur-md">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 font-mono text-xs text-sky-300">
          {SITE_CONFIG.osName} v{SITE_CONFIG.version}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
          {SITE_CONFIG.authorName}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Preparando el portafolio interactivo. Programación, datos, DevOps, nube e inteligencia
          artificial.
        </p>
      </section>
    </main>
  );
}
