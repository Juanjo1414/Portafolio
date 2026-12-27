# Feature `window` — Marcos y capa de ventanas

Implementa la representación visual y accesible de las ventanas del escritorio de JuanjoOS:

- `WindowFrame.tsx` — Marco no modal (`role="dialog"`) con barra de título arrastrable, doble clic para maximizar, controles grandes con tooltip y tirador de redimensionamiento.
- `WindowLayer.tsx` — Conecta `useWindowStore` con el registro `APPS_REGISTRY`, cargando cada app de forma perezosa con `React.lazy` y `<Suspense>`.
- `index.ts` — Punto de entrada público de la feature.

## Por dónde empezar

Lee primero `src/core/window-manager/window-manager.ts` y luego `WindowFrame.tsx`.

Las ventanas minimizadas siguen montadas, ocultas y sin recibir foco (`inert`). Así se conserva lo que la persona escribió, y al restaurarlas vuelven al tamaño que tenían (`restoreStatus`). Solo cerrar la ventana descarta su contenido.
