# Feature: `mobile-shell`

Interfaz móvil dedicada de JuanjoOS para pantallas menores a `768 px`.

## Qué contiene

- `MobileShell.tsx`: pantalla de inicio móvil con cabecera (fecha, ayuda «?» y cambio de tema), tarjeta de perfil con botón directo a la hoja de vida, cuadrícula de aplicaciones con etiquetas siempre visibles y dock inferior fijo con las 4 apps principales (`getDockApps()`).
- `MobileAppView.tsx`: vista de aplicación a pantalla completa con barra superior pegajosa («← Inicio» y botón de ayuda) y carga perezosa desde `src/config/apps.ts`.
- `MobileShell.test.tsx`: pruebas de componente sobre apertura en un toque, retorno con «← Inicio», botón atrás del navegador (`popstate`) y accesos directos de CV y ayuda.

## Decisiones clave

- **Sin arrastre de ventanas:** las apps se abren a pantalla completa para priorizar legibilidad y objetivos táctiles ≥ 44 × 44 px.
- **Historial del navegador:** al abrir una app se inserta una entrada de estado en `window.history` (preservando las propiedades de Next.js) para que el botón atrás regrese al inicio móvil en lugar de salir del sitio.
- **Abierto/Cerrado (OCP):** consume `getDesktopApps()`, `getDockApps()` y `load()` desde el registro central `src/config/apps.ts`.
