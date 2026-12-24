# Feature `onboarding` — Bienvenida, recorrido guiado y pistas

Ayuda a cualquier visitante (especialmente personas sin perfil técnico) a entender JuanjoOS en los primeros segundos sin leer manuales:

- `WelcomeCard.tsx` — Tarjeta de primera visita con 4 botones grandes (Hoja de vida, Proyectos, Asistente y Explorar) más el acceso al recorrido guiado.
- `GuidedTour.tsx` — Recorrido opcional de 4 pasos, saltable en cualquier momento y repetible desde Ayuda o Configuración.
- `InactivityHint.tsx` — Burbuja suave que aparece una vez por sesión si no se abre ninguna ventana.

## Por dónde empezar

Revisa `WelcomeCard.tsx` y `src/stores/session-store.ts`.
