# Feature `window` — Marcos y capa de ventanas

Implementa la representación visual y accesible de las ventanas del escritorio de JuanjoOS:

- `WindowFrame.tsx` — Marco no modal (`role="dialog"`) con barra de título arrastrable, doble clic para maximizar, controles grandes con tooltip y tirador de redimensionamiento.
- `WindowLayer.tsx` — Conecta `useWindowStore` con el registro `APPS_REGISTRY`, cargando cada app de forma perezosa con `React.lazy` y `<Suspense>`.
- `index.ts` — Punto de entrada público de la feature.

## Por dónde empezar

Lee primero `src/core/window-manager/window-manager.ts` y luego `WindowFrame.tsx`.
