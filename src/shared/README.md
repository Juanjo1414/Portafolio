# `src/shared/` — Primitivas UI, hooks reutilizables e i18n

Reúne piezas transversales que pueden usar múltiples features sin crear acoplamiento entre ellas:

- `ui/` — Componentes base accesibles (botones, insignias, tooltips, íconos, contenedores con scroll).
- `hooks/` — Hooks reutilizables (`useMediaQuery`, `useReducedMotion`, `useDraggable`, `useResizable`, `useHotkeys`).
- `i18n/` — Diccionarios de textos de interfaz en español e inglés (`es.ts`, `en.ts`, `useT.ts`) sin jerga innecesaria.
- `lib/` — Utilidades pequeñas (`cn.ts`, formateo de fechas).

## Por dónde empezar

Antes de duplicar un componente o un texto de botón dentro de una feature, revisa si ya existe aquí.
