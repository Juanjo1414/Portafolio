# ADR 0004 — Identidad visual «Valle de Aburrá»

- **Estado:** Aceptada
- **Fecha:** 2026-12-24
- **Autor:** Juan José Jaramillo Mora

## Contexto

La primera interfaz (fondo plano con retícula, tarjetas y barra tipo sitio web) parecía un panel de administración y no un sistema operativo. Además podía ser el portafolio de cualquiera.

## Decisión

- El fondo es **Medellín**: las montañas del Valle de Aburrá con sus barrios, el centro con el edificio Coltejer, el metrocable y el metro. Está en `src/shared/ui/valley/`.
- **El nombre asoma detrás de las montañas**, a la escala de un edificio. En la pantalla de bloqueo ese lugar lo ocupa la hora. Usa Big Shoulders, una letra alta y angosta como una torre; el resto de la interfaz usa Plus Jakarta Sans.
- **El cielo sigue la hora real de la ciudad**: amanecer, día, atardecer y noche en hora de Colombia, sin importar desde dónde se visite. El tema claro u oscuro decide qué versión se ve, para mantener el contraste.
- **El movimiento cuenta algo**: al arrancar, la ciudad se enciende del centro hacia las laderas; las ventanas suben desde el dock y vuelven a él. Todo se detiene con «reducir movimiento».
- Cada app tiene un mosaico de color (`shared/ui/AppTile`) que se repite en escritorio, dock, menú Inicio y móvil.

## Consecuencias

- Todo es SVG y CSS, sin `<canvas>` ni imágenes pesadas. Las luces se dibujan en pocos trazos, no en cientos de elementos.
- La escena se ajusta por proporción de pantalla en `globals.css`: teléfono vertical, teléfono acostado, tableta, portátil y monitor ancho.
- Se mantienen las reglas de usabilidad de `AGENTS.md`: nombres siempre visibles, un solo clic y «Hoja de vida» a la vista.
