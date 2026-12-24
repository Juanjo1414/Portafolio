# App: `terminal`

Consola interactiva opcional de JuanjoOS para perfiles técnicos y entrevistadores.

## Qué contiene

- `index.tsx`: interfaz de terminal con chips de comandos rápidos, historial navegable (`↑` / `↓`), autocompletado (`Tab`) y ejecución de efectos seguros (`open`, `theme`, `clear`).
- `terminal.test.tsx`: pruebas de componente verificando ejecución de comandos y limpieza de pantalla.

## Extensibilidad

Los comandos viven en `src/core/terminal/commands.ts` (Principio Abierto/Cerrado).
