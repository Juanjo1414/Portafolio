# `worker/`

Código que solo existe en Cloudflare. El resto de la app no sabe que corre allí.

- `index.ts`: entrada del Worker. Une el servidor generado por OpenNext con el contador de límites.
- `rate-limit-counter.ts`: Durable Object que cuenta peticiones por IP y por día.
- `tsconfig.json`: tipos de Workers, separados de los tipos del navegador que usa `src/`.

La regla de conteo no está aquí, sino en [`src/core/rate-limit/`](../src/core/rate-limit/), donde se prueba sin Cloudflare.
