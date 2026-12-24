# Feature: `mobile-shell`

Interfaz móvil dedicada de JuanjoOS para pantallas menores a `768 px`.

## Qué contiene

- `MobileShell.tsx`: pantalla de inicio como la de un teléfono, con el fondo del valle, fecha, ayuda «?» y tema, tarjeta de perfil con acceso a la hoja de vida, cuadrícula de íconos y dock (`getDockApps()`). Lo que está en el dock no se repite en la cuadrícula.
- `MobileAppView.tsx`: vista de aplicación a pantalla completa con barra superior pegajosa («← Inicio» y botón de ayuda) y carga perezosa desde `src/config/apps.ts`.
- `MobileShell.test.tsx`: pruebas de componente sobre apertura en un toque, retorno con «← Inicio», botón atrás del navegador (`popstate`) y accesos directos de CV y ayuda.

## Decisiones clave

- **Sin arrastre de ventanas:** las apps se abren a pantalla completa para priorizar legibilidad y objetivos táctiles ≥ 44 × 44 px.
- **Historial del navegador:** al abrir una app se inserta una entrada de estado en `window.history` (preservando las propiedades de Next.js) para que el botón atrás regrese al inicio móvil en lugar de salir del sitio.
- **Abierto/Cerrado (OCP):** consume `getDesktopApps()`, `getDockApps()` y `load()` desde el registro central `src/config/apps.ts`.
