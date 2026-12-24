# ADR 0003 — Identidad visual «Valle de Aburrá»

- Estado: aceptada
- Fecha: 2026-12-24

## Contexto

La primera interfaz (fondo plano con retícula, tarjetas y barra de tareas tipo sitio web) se percibía como un panel de administración y no como un sistema operativo. La referencia que se tenía en mente era un portafolio con pantalla de bloqueo, íconos de color y dock.

## Decisión

- El fondo es el Valle de Aburrá, donde está Medellín: montañas en capas y luces de ciudad, dibujadas en SVG con una semilla fija (`shared/ui/ValleyScene`). El tema claro pinta el mismo valle de día.
- Cada app tiene un mosaico de color (`shared/ui/AppTile`) que se repite en escritorio, dock, menú Inicio y móvil.
- La barra de tareas es un dock centrado con las apps ancladas (`pinnedToDock` en el registro) y las ventanas abiertas.
- La Bienvenida es un aviso lateral que no tapa el escritorio.

Se mantienen las reglas de usabilidad de `AGENTS.md`: nombres siempre visibles, un solo clic y «Hoja de vida» a la vista.

## Consecuencias

- Desaparece el fondo animado en `<canvas>`; el nuevo es estático salvo el titileo en CSS.
- La preferencia de fondo `telemetry` pasa a llamarse `valley`. No hay migración porque el sitio aún no está publicado.
