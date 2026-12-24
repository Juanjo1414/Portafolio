/**
 * Configuración principal de Next.js para JuanjoOS.
 *
 * Define las cabeceras de seguridad HTTP (CSP, prevención de clickjacking,
 * sniffing de tipos MIME y permisos restringidos) desde la primera versión,
 * además de desactivar la cabecera `X-Powered-By` para no exponer detalles
 * innecesarios del servidor.
 */

import type { NextConfig } from 'next';

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Construye la política de seguridad de contenido (CSP).
 *
 * En producción se bloquea `unsafe-eval` para reducir la superficie de ataque
 * frente a XSS. En desarrollo Next.js necesita `unsafe-eval` para el hot reload.
 */
function buildContentSecurityPolicy(): string {
  const scriptSrc = isProduction
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isProduction ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
}

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: buildContentSecurityPolicy(),
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // El servidor de Cloudflare no redimensiona imágenes; ya se guardan en WebP y a su tamaño.
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
