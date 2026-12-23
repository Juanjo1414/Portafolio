# Progreso del proyecto

> Fuente de verdad del avance. **Todo agente lo lee al empezar y lo actualiza al terminar** (ver `AGENTS.md`, sección 2).
> Estados: ⬜ pendiente · 🟨 en progreso · ✅ hecho · ⛔ bloqueado

## Estado actual
- **Fase:** 2 — Núcleo del SO
- **Tarea en curso:** F2-T5 y F2-T6 · Desktop, Taskbar y Tokens de diseño/temas
- **Siguiente tarea:** F2-T5 · `Desktop`, `Taskbar` y tokens de diseño claro/oscuro + acentos (`F2-T6`)
- **Último agente / fecha:** Antigravity · 2026-12-23
- **Versión en producción:** —

## Siguiente paso exacto
> Escribe aquí, con detalle, lo que debe hacer el próximo agente (archivo, función, qué falta y cómo verificarlo).

Implementar `Desktop` (fondo técnico de telemetría/constelación de datos, íconos de un solo clic con texto siempre visible, estado vacío amable), `Taskbar` (Inicio, apps abiertas con nombre, botón "Hoja de vida" y "?" siempre visibles, cambio rápido de tema y reloj) y tokens claro/oscuro + 5 acentos en `globals.css`, conectados en `src/app/page.tsx`, más E2E `F2-T7`.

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
- ⬜ F2-T5 Desktop, Taskbar y WindowLayer
- ⬜ F2-T6 Tokens de diseño y temas
- ⬜ F2-T7 E2E de ventanas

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

<!--
### AAAA-MM-DD · Claude Code | Antigravity
- Tareas: F0-T1 ✅, F0-T2 🟨
- Hecho: …
- Decisiones: …
- Problemas: …
- Commits: abc1234, def5678
-->
