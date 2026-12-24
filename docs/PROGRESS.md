# Progreso del proyecto

> Fuente de verdad del avance. **Todo agente lo lee al empezar y lo actualiza al terminar** (ver `AGENTS.md`, sección 2).
> Estados: ⬜ pendiente · 🟨 en progreso · ✅ hecho · ⛔ bloqueado

## Estado actual
- **Fase:** 3 — Apps principales
- **Tarea en curso:** ninguna (Fase 2 recién cerrada)
- **Siguiente tarea:** F3-T1 · Sobre mí (`src/features/apps/about/`)
- **Último agente / fecha:** Antigravity · 2026-12-23
- **Versión en producción:** —

## Siguiente paso exacto
> Escribe aquí, con detalle, lo que debe hacer el próximo agente (archivo, función, qué falta y cómo verificarlo).

Fases 0, 1 y 2 completadas al 100 % en `dev/Juanjo`. Empezar `F3-T1` implementando la app real "Sobre mí" en `src/features/apps/about/` (foto, nombre, titular, disponibilidad, resumen, áreas de enfoque con su stack y botones que abren Proyectos, Hoja de vida y Contacto), todo leído desde `usePortfolioContent()` sin datos en código.

## Checklist por fase

### Fase 0 — Fundaciones
- ✅ F0-T1 Crear el proyecto
- ✅ F0-T2 Calidad de código (ESLint, Prettier, boundaries, jsdoc, docs:check)
- ✅ F0-T3 Pruebas (Vitest, Playwright)
- ✅ F0-T4 Hooks (Husky, lint-staged, commitlint)
- ✅ F0-T5 CI (`ci.yml`, plantillas, Dependabot)
- ✅ F0-T6 CD (`deploy.yml`, Vercel, release-please)
- ✅ F0-T7 Documentación base (README raíz y por carpeta, ADR 0001, ARQUITECTURA, GUIA_DEL_CODIGO, RECETAS)

### Fase 1 — Contenido como datos
- ✅ F1-T1 Esquemas Zod
- ✅ F1-T2 ContentRepository y selectores
- ✅ F1-T3 Generar JSON Schema y validador
- ✅ F1-T4 Contenido semilla
- ✅ F1-T5 Factories de prueba
- ✅ F1-T6 ACTUALIZAR_CV.md y ADR 0002

### Fase 2 — Núcleo del SO
- ✅ F2-T1 window-manager puro (TDD)
- ✅ F2-T2 window-store y KeyValueStorage
- ✅ F2-T3 Registro de apps
- ✅ F2-T4 useDraggable, useResizable y WindowFrame
- ✅ F2-T5 Desktop, Taskbar y WindowLayer
- ✅ F2-T6 Tokens de diseño y temas
- ✅ F2-T7 E2E de ventanas

### Fase 3 — Apps principales
- ⬜ F3-T1 Sobre mí
- ⬜ F3-T2 Proyectos
- ⬜ F3-T3 Currículum
- ⬜ F3-T4 Contacto
- ⬜ F3-T5 Pruebas de apps y E2E de descarga del CV

### Fase 4 — Experiencia de SO
- ⬜ F4-T1 Arranque
- ⬜ F4-T2 Login y modo reclutador (botón)
- ⬜ F4-T3 Menú de inicio y buscador
- ⬜ F4-T4 Configuración
- ⬜ F4-T5 Notificaciones
- ⬜ F4-T6 E2E de flujos 1, 3 y 7
- ⬜ F4-T7 Bienvenida, recorrido guiado y pistas
- ⬜ F4-T8 App Ayuda y botón "?"
- ⬜ F4-T9 Revisión de textos sin jerga y tooltips
- ⬜ F4-T10 E2E de primera visita y ayuda
- ⬜ F4-T11 Primera prueba de usabilidad (≥ 3 personas)

### Fase 5 — Responsive y móvil
- ⬜ F5-T1 Selección de shell
- ⬜ F5-T2 MobileShell
- ⬜ F5-T3 Tablet
- ⬜ F5-T4 Revisión en todos los anchos
- ⬜ F5-T5 E2E móvil y axe

### Fase 6 — Asistente IA
- ⬜ F6-T1 Interfaces, validación y ChatService
- ⬜ F6-T2 Base de conocimiento y system prompt
- ⬜ F6-T3 Implementaciones (Anthropic, Fake, rate limiters)
- ⬜ F6-T4 Route Handler `/api/chat`
- ⬜ F6-T5 App Asistente
- ⬜ F6-T6 Evals y ADR 0003
- ⬜ F6-T7 E2E del asistente

### Fase 7 — Reclutador, PDF y SEO
- ⬜ F7-T1 Ruta `/cv`
- ⬜ F7-T2 Modo reclutador en el SO
- ⬜ F7-T3 Generación del PDF
- ⬜ F7-T4 Metadatos, OG, sitemap, JSON-LD y cabeceras
- ⬜ F7-T5 Lighthouse CI
- ⬜ 🚀 Release v1.0.0

### Fase 8 — Extras
- ⬜ F8-T1 Terminal
- ⬜ F8-T2 Logros/XP
- ⬜ F8-T3 Inglés (i18n)
- ⬜ F8-T4 Formulario de contacto (opcional)
- ⬜ F8-T5 Acciones del asistente

### Fase 9 — Pulido
- ⬜ F9-T1 README profesional
- ⬜ F9-T2 Auditoría de accesibilidad
- ⬜ F9-T3 Pruebas visuales (opcional)
- ⬜ F9-T4 Limpieza (knip, TODOs)
- ⬜ F9-T5 Prueba de usabilidad final (≥ 5 personas)
- ⬜ F9-T6 Revisión de documentación "de ojos nuevos"

## Datos que Juan debe completar (`TODO(juan)`)
- [x] Nombre definitivo del SO (confirmado: JuanjoOS)
- [ ] Foto de perfil
- [ ] Proyectos a mostrar, orden y capturas
- [ ] Correo de contacto público
- [ ] URL de LinkedIn

## Pendientes detectados
> Problemas o mejoras encontrados fuera del alcance de la tarea en curso.

—

## Bitácora de sesiones
> Más reciente arriba. Una entrada por sesión.

### 2026-12-23 · Antigravity
- Tareas: Fase 0 (`F0-T1` a `F0-T7`) ✅, Fase 1 (`F1-T1` a `F1-T6`) ✅, Fase 2 (`F2-T1` a `F2-T7`) ✅
- Hecho: Inicialización de Git local (`main` + `dev/Juanjo`, ignorando video `.mp4`), scaffold Next.js 16 + TS 5.9 strict + Tailwind v4 + cabeceras de seguridad, ESLint flat config con `eslint-plugin-boundaries` v7 y `eslint-plugin-jsdoc`, `scripts/check-docs.ts`, Vitest con cobertura ≥ 80 % y Playwright (`desktop` + `mobile` + axe-core), Husky/lint-staged/commitlint, CI/CD (`ci.yml`, `deploy.yml`, `release-please.yml`, smoke tests), documentación base + ADR 0001 y ADR 0002, esquemas Zod + `ContentRepository` + selectores puros + generador JSON Schema + validador de contenido + contenido semilla + factories, gestor de ventanas puro con TDD, `KeyValueStorage` + stores Zustand, registro OCP de apps perezosas, `WindowFrame`/`WindowLayer`, `Desktop` con fondo de topología en `<canvas>`, `Taskbar`, sistema de temas claro/oscuro + 5 acentos AA y E2E de ventanas.
- Decisiones: TypeScript `^5.9.3` por compatibilidad de peer deps con `eslint-config-next@16.5.3` (documentado en `docs/adr/0001-stack.md`); `z.toJSONSchema()` nativo de Zod v4 para los esquemas de `content/schemas/` (`docs/adr/0002-contenido-como-datos.md`); estética propia "Obsidian Telemetry / Editorial Studio" con grafo de datos y nube en canvas.
- Problemas: 14 marcadores `TODO(juan)` abiertos en `content/*.json` para datos personales pendientes de confirmar por Juan (correo público, LinkedIn, nivel Aptis, fechas exactas y enlaces de proyectos).
- Siguiente paso: Iniciar Fase 3 (`F3-T1` · app Sobre mí).

<!--
### AAAA-MM-DD · Claude Code | Antigravity
- Tareas: F0-T1 ✅, F0-T2 🟨
- Hecho: …
- Decisiones: …
- Problemas: …
- Commits: abc1234, def5678
-->
