# Progreso del proyecto

> Fuente de verdad del avance. **Todo agente lo lee al empezar y lo actualiza al terminar** (ver `AGENTS.md`, sección 2).
> Estados: ⬜ pendiente · 🟨 en progreso · ✅ hecho · ⛔ bloqueado

## Estado actual
- **Fase:** fases técnicas 0–9 implementadas ✅ · contenido real en español e inglés ✅ · rediseño «Valle de Aburrá» ✅
- **Tarea en curso:** ninguna
- **Siguiente tarea:** hacer las pruebas de usabilidad `F4-T11` / `F9-T5`
- **Última actualización:** 2027-01-02
- **Versión en producción:** 0.1.0 en <https://juanjo.somospits.com.co>, se publica sola al fusionar en `main` desde el 2026-12-27

## Siguiente paso exacto
> Escribe aquí, con detalle, lo que debe hacer la próxima sesión (archivo, función, qué falta y cómo verificarlo).

1. Juan hace las pruebas de usabilidad presenciales `F4-T11` y `F9-T5`.
2. Opcional: verificar un dominio en Resend. El remitente actual, `onboarding@resend.dev`, solo puede escribir al correo de la cuenta de Resend.

## Checklist por fase

### Fase 0 — Fundaciones
- ✅ F0-T1 Crear el proyecto
- ✅ F0-T2 Calidad de código (ESLint, Prettier, boundaries, jsdoc, docs:check)
- ✅ F0-T3 Pruebas (Vitest, Playwright)
- ✅ F0-T4 Hooks (Husky, lint-staged, commitlint)
- ✅ F0-T5 CI (`ci.yml`, plantillas, Dependabot)
- ✅ F0-T6 CD (`deploy.yml`, Cloudflare Workers)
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
- ✅ F3-T1 Sobre mí
- ✅ F3-T2 Proyectos
- ✅ F3-T3 Currículum
- ✅ F3-T4 Contacto
- ✅ F3-T5 Pruebas de apps y E2E de descarga del CV

### Fase 4 — Experiencia de SO
- ✅ F4-T1 Arranque
- ✅ F4-T2 Login y modo reclutador (botón)
- ✅ F4-T3 Menú de inicio y buscador
- ✅ F4-T4 Configuración
- ✅ F4-T5 Notificaciones
- ✅ F4-T6 E2E de flujos 1, 3 y 7
- ✅ F4-T7 Bienvenida, recorrido guiado y pistas
- ✅ F4-T8 App Ayuda y botón "?"
- ✅ F4-T9 Revisión de textos sin jerga y tooltips
- ✅ F4-T10 E2E de primera visita y ayuda
- ⬜ F4-T11 Primera prueba de usabilidad (≥ 3 personas) *(pendiente de validación presencial por Juan)*

### Fase 5 — Responsive y móvil
- ✅ F5-T1 Selección de shell
- ✅ F5-T2 MobileShell
- ✅ F5-T3 Tablet
- ✅ F5-T4 Revisión en todos los anchos
- ✅ F5-T5 E2E móvil y axe

### Fase 6 — Asistente IA
- ✅ F6-T1 Interfaces, validación y ChatService
- ✅ F6-T2 Base de conocimiento y system prompt
- ✅ F6-T3 Implementaciones (Anthropic, Fake, rate limiters)
- ✅ F6-T4 Route Handler `/api/chat`
- ✅ F6-T5 App Asistente
- ✅ F6-T6 Evals y ADR 0003
- ✅ F6-T7 E2E del asistente

### Fase 7 — Reclutador, PDF y SEO
- ✅ F7-T1 Ruta `/cv`
- ✅ F7-T2 Modo reclutador en el SO
- ✅ F7-T3 Generación del PDF
- ✅ F7-T4 Metadatos, OG, sitemap, JSON-LD y cabeceras
- ✅ F7-T5 Lighthouse CI
- ⬜ 🚀 Release v1.0.0 *(listo para PR a `main` cuando Juan lo decida)*

### Fase 8 — Extras
- ✅ F8-T1 Terminal
- ✅ F8-T2 Logros/XP
- ✅ F8-T3 Inglés (i18n)
- ✅ F8-T4 Formulario de contacto (opcional)
- ✅ F8-T5 Acciones del asistente

### Fase 9 — Pulido
- ✅ F9-T1 README profesional
- ✅ F9-T2 Auditoría de accesibilidad (E2E teclado + axe)
- ⬜ F9-T3 Pruebas visuales *(opcional en CI Linux)*
- ✅ F9-T4 Limpieza, `.env.example` y docs al día
- ⬜ F9-T5 Prueba de usabilidad final (≥ 5 personas) *(pendiente presencial por Juan)*
- ⬜ F9-T6 Revisión de documentación "de ojos nuevos" *(opcional)*

## Datos que Juan debe confirmar
- [ ] Fecha del certificado *Fundamentals of Deep Learning* (NVIDIA): no está en el CV y se muestra sin fecha.
- [ ] Capturas reales de Workmeld y Brushy AI: hoy tienen una ilustración.
- [ ] Repositorio público de Workmeld, si lo habrá.

## Pendientes detectados
> Problemas o mejoras encontrados fuera del alcance de la tarea en curso.

- `terser` está forzado a una versión corregida en `pnpm-workspace.yaml`, porque OpenNext fija una con un aviso de seguridad. Quitar la regla cuando OpenNext actualice.
- `@types/node` quedó en la versión 26 y el proyecto corre sobre Node 24. Los tipos podrían aceptar funciones que Node 24 no tiene; conviene subirlos junto con Node.

## Bitácora de sesiones
> Más reciente arriba. Una entrada por sesión.

### 2027-01-02
- Hecho: reglas de trabajo ajustadas en `AGENTS.md` y `CLAUDE.md`. Un cambio solo visual o de textos se verifica con tipos, build y una revisión en el navegador; las pruebas las corre el hook de push y el resto, el CI.
- Corregido: `ws` sube a 8.23.4 con una regla en `pnpm-workspace.yaml`, por avisos de seguridad altos que bloqueaban el CI. Solo lo usa wrangler, en desarrollo y despliegue.
- Decisiones: los PR los fusiona siempre Juan, sin excepciones.
- Siguiente paso: pruebas de usabilidad.

### 2026-12-27 (parte 4)
- Hecho: PR #10 publicado; los botones del asistente funcionan en producción y ninguna ventana se abre sola. `pnpm evals`: 12/12.
- Hecho: publicación automática activa (secretos en el entorno `production` y variable `SITE_URL`). La primera corrida de `deploy.yml` publicó y pasó la comprobación.
- Hecho: formulario de contacto activo con Resend; un mensaje de prueba enviado desde el sitio llegó al correo.
- Sin probar: la vuelta automática a la versión anterior.
- Siguiente paso: pruebas de usabilidad.

### 2026-12-27 (parte 3)
- Hecho: PR #9 publicado a mano y asistente comprobado en producción con la IA real.
- Corregido: el asistente abría ventanas sin que se lo pidieran y tapaba su respuesta; ahora ofrece un botón («Abrir Ascua»). La portada del detalle de un proyecto se aplastaba en pantallas bajas. En celular, una dirección larga se salía del mensaje.
- Decisiones: la persona abre las ventanas, no el modelo (ADR 0003, punto 5).
- Siguiente paso: publicar este cambio cuando el PR esté en `main`.

### 2026-12-27 (parte 2)
- Hecho: el asistente usa Cloudflare Workers AI (`WorkersAiChatModel`), sin clave y con el cupo gratuito de la cuenta. Las evaluaciones prueban ese mismo modelo.
- Decisiones: ADR 0006 (modelo, razonamiento apagado, orden de elección y cupo agotado).
- Siguiente paso: publicar y hacerle una pregunta al asistente en producción.

### 2026-12-27
- Hecho: revisión completa del portafolio (código, API, navegador y producción). Cada fallo corregido tiene su prueba, salvo los ajustes de textos y de tamaño de letra.
- Corregido: minimizar una ventana borraba lo escrito y la conversación con el asistente; una ventana maximizada volvía en tamaño normal; el título de una ventana abierta no cambiaba de idioma.
- Corregido: `skills` en la Terminal mostraba «[object Object]», los errores de la API salían en español con el sitio en inglés y quedaban etiquetas sin traducir.
- Agregado: página 404 propia, dirección canónica de la portada y límites de texto compartidos entre el formulario y `/api/contact`.
- Siguiente paso: publicar con `pnpm cf:deploy` cuando el PR esté en `main`.

### 2026-12-24 (parte 4)
- Hecho: el PDF de la hoja de vida usa formato ATS en los dos idiomas, con la estructura del CV de Juan (una columna, palabras clave, letra Times y enlaces que se pueden pulsar).
- Hecho: icono de la pestaña (cabina del Metrocable) y título con el nombre primero.
- Hecho: Ascua describe el producto real de PITS; se agregan App de carta y Claude Wrapped. Los repositorios de PITS son privados, así que esos proyectos enlazan solo al sitio publicado.
- Hecho: nube (nivel básico), DevOps, pruebas, arquitectura y MLOps en habilidades y estudios. Se muestran los conocimientos, sin nombrar las materias.
- Decisiones: el teléfono no se publica en el sitio ni en el PDF.
- Siguiente paso: publicar los cambios con `pnpm cf:deploy` cuando el PR esté en `main`.

### 2026-12-24 (parte 3)
- Hecho: paso a Cloudflare Workers (ADR 0005), límites con Durable Objects, protecciones de la API, errores reales del asistente antes de responder, contenido real en dos idiomas con capturas de los proyectos, PDF en ambos idiomas, fondo de Medellín con hora real y ajustes para todos los tamaños de pantalla.
- Hecho: CI con acciones fijadas por SHA, búsqueda de secretos en todo el historial, auditoría de dependencias que bloquea, CodeQL y `SECURITY.md`.
- Eliminado: Vercel, Upstash, Lighthouse CI, release-please, portadas de texto, `AppPlaceholder` y `AUDITORIA.md` (sus hallazgos quedaron corregidos).

### 2026-12-23 (parte 5) · Antigravity
- Tareas: Fases 6, 7, 8 y 9 técnicas (`F6-T1`–`F6-T7`, `F7-T1`–`F7-T5`, `F8-T1`–`F8-T5`, `F9-T1`, `F9-T2`, `F9-T4`) ✅
- Hecho: Implementados dominio puro e infraestructura del Asistente IA (`ChatService`, `buildKnowledgeBase` con snapshot, `buildSystemPrompt` + acciones seguras `[[OPEN_APP:...]]`, `FakeChatModel`, `AnthropicChatModel` SSE, `MemoryRateLimiter`, `UpstashRateLimiter`, `/api/chat`, UI con `SafeMarkdown`, `evals/`, `chat-evals.yml`, ADR 0003 y E2E Flujo 6), `CvDocument` reutilizable + ruta SSR `/cv` imprimible (`?lang=es|en`) + `RecruiterView` + OG/sitemap/robots/JSON-LD + `lighthouserc.json` + E2E Flujo 5, Terminal interactiva OCP, sistema de Logros/XP persistido con toasts, selector de idioma `ES / EN` en barra de tareas y shell móvil, formulario de contacto opcional + `/api/contact` (Resend + honeypot + Zod + rate limit), README profesional con Mermaid, `.env.example` actualizado, E2E Flujo 9 (teclado + Terminal + Logros + idioma + axe) y documentación sincronizada.
- Decisiones: `fetch` nativo para Anthropic SSE, Upstash REST y Resend (cero SDKs pesados); `SafeMarkdown` sin `dangerouslySetInnerHTML`; `window.print()` con `@media print` en `/cv`.
- Problemas: Pendientes manuales de Juan: 14 `TODO(juan)` en `content/*.json`, pruebas presenciales (`F4-T11`, `F9-T5`) y claves reales en Vercel/GitHub si activa API IA o correo.
- Siguiente paso: Revisión de Juan, completar `TODO(juan)` y abrir PR `dev/Juanjo → main`.

### 2026-12-23 (parte 4) · Antigravity
- Tareas: Fase 5 (`F5-T1` a `F5-T5`) ✅
- Hecho: Implementados `shell-mode.ts` puro (`resolveShellMode`), `useMediaQuery` y `useShellMode` basados en `useSyncExternalStore` (sin *hydration mismatch*, mostrando `BootScreen` mientras monta en cliente), `MobileShell` y `MobileAppView` (cabecera con fecha, ayuda y tema, tarjeta de perfil con botón CV, cuadrícula de apps, dock inferior de 4 apps, apps a pantalla completa con carga perezosa e integración de `window.history` para botón atrás), modo tablet (`preferMaximized` en `window-store.ts`, `disableResize` y botones de 44×44 px en `WindowFrame`), pulido responsive (`overflow-x-hidden` y chips táctiles en `ProjectsApp`/`HelpApp`, `min-h-11` en pestañas de `Taskbar`), suite E2E `e2e/mobile.spec.ts` (Flujo 8, PDF válido, 360/390/768 px sin overflow y axe-core) y adaptación de `e2e/windows.spec.ts`, `e2e/apps.spec.ts` y `e2e/experience.spec.ts`.
- Decisiones: `useSyncExternalStore` para cumplir `react-hooks/set-state-in-effect` en React 19 y evitar *flash* de hidratación; `window.history.pushState` preserva el estado existente de Next.js App Router (`...window.history.state`).
- Problemas: Ninguno bloqueante. Siguen los 14 `TODO(juan)` en `content/*.json` y `F4-T11` (prueba presencial).
- Siguiente paso: Iniciar Fase 6 (`F6-T1` · interfaces `ChatModel`/`RateLimiter`, validación Zod y `ChatService`).

### 2026-12-23 (parte 3) · Antigravity
- Tareas: Fase 4 (`F4-T1` a `F4-T10`) ✅ (`F4-T11` pendiente de prueba presencial con usuarios reales)
- Hecho: Implementados `session-store.ts` y `notifications-store.ts`, `BootScreen` (saltable, `prefers-reduced-motion`, una vez por sesión), `LoginScreen` (sin contraseña + botón Modo reclutador), `NotificationCenter` (`aria-live="polite"`), buscador puro `search-index.ts` (insensible a tildes/mayúsculas sobre apps, proyectos y habilidades), `StartMenu` (`Ctrl + K`), ampliación de `SettingsApp` y `DesktopBackground` (3 fondos, interruptor de animaciones, idioma y repetir recorrido), `WelcomeCard` de primera visita con 4 botones grandes, `GuidedTour` de 4 pasos, `InactivityHint`, app `Help` conectada a `content/site-guide.json`, integración completa en `OsRoot`/`Desktop`/`Taskbar`, `docs/GUIA_DEL_CODIGO.md` actualizado y suite E2E `e2e/experience.spec.ts` (flujos 1, 3, 7, 10 y 11).
- Decisiones: Persistencia de `welcomeSeen` desacoplada vía `KeyValueStorage` (DIP); compatibilidad retroactiva de `wallpaper` con `.default('telemetry')` en Zod; `BootScreen` agenda la finalización inmediata en `setTimeout(..., 0)` cuando `prefers-reduced-motion` está activo para evitar renders en cascada.
- Problemas: Ninguno bloqueante. `F4-T11` queda listo para que Juan realice la prueba presencial con ≥ 3 personas no técnicas cuando termine el desarrollo; continúan los 14 `TODO(juan)` en `content/*.json`.
- Siguiente paso: Iniciar Fase 5 (`F5-T1` · `useMediaQuery` y selección de shell móvil/tablet/desktop).

### 2026-12-23 (parte 2) · Antigravity
- Tareas: Fase 3 (`F3-T1` a `F3-T5`) ✅
- Hecho: Implementadas las 4 apps principales conectadas 100 % a `content/` (**Sobre mí**, **Proyectos** con galería/filtros/buscador/detalle/`projectSlug`, **Hoja de vida** con secciones modulares y **Contacto** con copia al portapapeles `aria-live` y `mailto:`), utilidad de fechas `format-date.ts`, generador portable de PDFs del CV (`scripts/generate-cv-pdf.ts` + `scripts/prebuild.ts`), pruebas de componente con factories (80 tests, cobertura ≥ 89 % en todas las métricas) y E2E del flujo 4 (`e2e/apps.spec.ts`) verificando PDF válido (`%PDF-`) y axe-core en desktop y mobile.
- Decisiones: Generador PDF 1.4 puro en TypeScript para cumplir E2E del flujo 4 desde Fase 3 sin dependencias nativas pesadas (actualizable a `@react-pdf/renderer` en `F7-T3`); orquestador `scripts/prebuild.ts` portable Windows/Linux; reemplazo de ícono de marca `Linkedin` eliminado en `lucide-react` v1 por `Briefcase`.
- Problemas: Ninguno bloqueante. Siguen los 14 `TODO(juan)` pendientes en `content/*.json`.
- Siguiente paso: Iniciar Fase 4 (`F4-T1` · pantalla de arranque y `F4-T2` · login).

### 2026-12-24 · Claude Code (rediseño)

- Hecho: corregidos S1 (despliegue) y F1 (historial del chat). Nueva identidad visual (ADR 0003): fondo del valle, pantalla de bloqueo, dock, íconos de color, Bienvenida lateral, menú Inicio, Sobre mí, filtro de Proyectos y móvil.
- Pendiente de la auditoría: C1 (datos y notas `TODO` visibles), S2, S3, F2-F4, R1, R2, D2.
- Pendiente de diseño: foto real, capturas de proyectos, íconos arrastrables y repaso visual de Contacto, Terminal, Configuración, Logros, `/cv` y tablet.
- Siguiente paso: que Juan complete los datos de `content/*.json`.

### 2026-12-24 · Claude Code

- Tareas: auditoría completa (seguridad, funcionamiento, React y diseño). Sin cambios de código.
- Hecho: informe en `docs/AUDITORIA.md`; `docs/*.mp4` vuelve a `.gitignore`. Todas las verificaciones y E2E pasan.
- Problemas: notas `TODO(juan)` y datos falsos visibles, riesgo en `deploy.yml` y chat que falla con respuestas largas.
- Siguiente paso: que Juan confirme el plan de rediseño; corregir S1, F1 y C1 de la auditoría.

### 2026-12-23 · Antigravity
- Tareas: Fase 0 (`F0-T1` a `F0-T7`) ✅, Fase 1 (`F1-T1` a `F1-T6`) ✅, Fase 2 (`F2-T1` a `F2-T7`) ✅
- Hecho: Inicialización de Git local (`main` + `dev/Juanjo`, ignorando video `.mp4`), scaffold Next.js 16 + TS 5.9 strict + Tailwind v4 + cabeceras de seguridad, ESLint flat config con `eslint-plugin-boundaries` v7 y `eslint-plugin-jsdoc`, `scripts/check-docs.ts`, Vitest con cobertura ≥ 80 % y Playwright (`desktop` + `mobile` + axe-core), Husky/lint-staged/commitlint, CI/CD (`ci.yml`, `deploy.yml`, `release-please.yml`, smoke tests), documentación base + ADR 0001 y ADR 0002, esquemas Zod + `ContentRepository` + selectores puros + generador JSON Schema + validador de contenido + contenido semilla + factories, gestor de ventanas puro con TDD, `KeyValueStorage` + stores Zustand, registro OCP de apps perezosas, `WindowFrame`/`WindowLayer`, `Desktop` con fondo de topología en `<canvas>`, `Taskbar`, sistema de temas claro/oscuro + 5 acentos AA y E2E de ventanas.
- Decisiones: TypeScript `^5.9.3` (desde el 2026-12-24, `^6.0.3`) por compatibilidad de peer deps con `eslint-config-next@16.5.3` (documentado en `docs/adr/0001-stack.md`); `z.toJSONSchema()` nativo de Zod v4 para los esquemas de `content/schemas/` (`docs/adr/0002-contenido-como-datos.md`); estética propia "Obsidian Telemetry / Editorial Studio" con grafo de datos y nube en canvas.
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
