/**
 * Punto de entrada del Worker en Cloudflare.
 *
 * Reutiliza el servidor que genera OpenNext a partir de la app de Next.js y le
 * suma el Durable Object de los límites de uso, que debe exportarse desde aquí
 * para que Cloudflare lo reconozca.
 */

// @ts-expect-error El archivo lo genera `pnpm cf:build` y no trae tipos.
import nextHandler from '../.open-next/worker.js';

export { RateLimitCounter } from './rate-limit-counter';

const worker: ExportedHandler = {
  fetch: (request, env, ctx) => nextHandler.fetch(request, env, ctx),
};

export default worker;
