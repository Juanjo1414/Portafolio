/**
 * Imagen Open Graph dinámica de JuanjoOS (`src/app/opengraph-image.tsx`).
 *
 * Genera una tarjeta visual 1200×630 con la identidad «Obsidian Telemetry»
 * leyendo los datos oficiales desde `SITE_CONFIG` y `JsonContentRepository`.
 */

import { ImageResponse } from 'next/og';
import { SITE_CONFIG } from '@/config/site';
import { JsonContentRepository } from '@/infrastructure/content/json-content-repository';

/** Texto alternativo descriptivo para redes sociales. */
export const alt = `${SITE_CONFIG.osName} · ${SITE_CONFIG.authorName}`;

/** Tamaño estándar recomendado para Open Graph. */
export const size = { width: 1200, height: 630 };

/** Tipo MIME generado por `ImageResponse`. */
export const contentType = 'image/png';

/**
 * Construye la imagen Open Graph principal del portafolio.
 *
 * @returns Imagen PNG 1200×630 con nombre, titular y estética del sistema operativo.
 */
export default function OpenGraphImage(): ImageResponse {
  const profile = new JsonContentRepository().getProfile();

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px',
        background: 'linear-gradient(135deg, #050811 0%, #0b1426 60%, #081e30 100%)',
        color: '#f8fafc',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '24px',
          color: '#38bdf8',
        }}
      >
        <span
          style={{
            width: '14px',
            height: '14px',
            borderRadius: '9999px',
            background: '#38bdf8',
          }}
        />
        <span>{SITE_CONFIG.osName}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ fontSize: '64px', fontWeight: 700, letterSpacing: '-0.02em' }}>
          {profile.fullName}
        </div>
        <div style={{ fontSize: '28px', color: '#cbd5e1', maxWidth: '960px' }}>
          {profile.headline.es}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '22px',
          color: '#94a3b8',
        }}
      >
        <span>{profile.location}</span>
        <span>/cv · Software · Datos · DevOps · Nube · IA</span>
      </div>
    </div>,
    { ...size },
  );
}
