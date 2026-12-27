# Guía de recorrido del código

Este documento explica **por dónde empezar a leer** el repositorio según lo que quieras entender.

## 1. Configuración global y arranque de Next.js

1. [`src/config/site.ts`](../src/config/site.ts) — Identidad centralizada del sistema operativo (`JuanjoOS`, versión, URL e idioma por defecto).
2. [`next.config.ts`](../next.config.ts) — Cabeceras de seguridad HTTP (CSP, anti-clickjacking, HSTS, permisos).
3. [`src/app/layout.tsx`](../src/app/layout.tsx) — Fuentes tipográficas (`Plus Jakarta Sans`, `JetBrains Mono` y `Big Shoulders` para el nombre gigante), metadatos base y viewport móvil.
4. [`src/app/globals.css`](../src/app/globals.css) — Tokens CSS base de superficies, texto y acentos.
5. [`src/app/page.tsx`](../src/app/page.tsx) — Punto de entrada de la ruta principal `/`.

## 2. Calidad, fronteras arquitectónicas y verificación

1. [`eslint.config.mjs`](../eslint.config.mjs) — Reglas `boundaries/dependencies`, pureza de `src/core` y JSDoc obligatorio en símbolos exportados.
2. [`scripts/check-docs.ts`](../scripts/check-docs.ts) — Verificador automático de cabeceras de archivo y `README.md` por carpeta.
3. [`vitest.config.ts`](../vitest.config.ts) y [`playwright.config.ts`](../playwright.config.ts) — Pruebas unitarias (umbral 80 %) y E2E en escritorio/móvil con axe-core.

## 3. Flujo de contenido como datos (Fase 1)

1. [`content/*.json`](../content/README.md) — Fuente única de verdad (perfil, proyectos, experiencia, educación, habilidades, certificaciones y guía del sitio).
2. [`src/core/content/schemas.ts`](../src/core/content/schemas.ts) y [`src/core/content/types.ts`](../src/core/content/types.ts) — Esquemas Zod y tipos TypeScript inferidos automáticamente.
3. [`src/core/content/content-repository.ts`](../src/core/content/content-repository.ts) y [`src/core/content/selectors.ts`](../src/core/content/selectors.ts) — Contrato `ContentRepository` y funciones puras de ordenamiento, filtrado e idioma.
4. [`src/infrastructure/content/json-content-repository.ts`](../src/infrastructure/content/json-content-repository.ts) — Archivos incluidos en el build, con validación Zod y caché en memoria.
5. [`scripts/generate-schemas.ts`](../scripts/generate-schemas.ts) y [`scripts/validate-content.ts`](../scripts/validate-content.ts) — Generación de JSON Schema para VS Code y validación completa de datos + activos en `public/`.
6. [`src/test/factories.ts`](../src/test/factories.ts) — Datos sintéticos y repositorio falso para que ninguna prueba dependa del CV real.

## 4. Ciclo de vida de una ventana y escritorio (Fase 2)

1. [`src/core/window-manager/types.ts`](../src/core/window-manager/types.ts), [`layout.ts`](../src/core/window-manager/layout.ts) y [`window-manager.ts`](../src/core/window-manager/window-manager.ts) — Lógica pura de apilamiento (`zIndex`), cascada, acotamiento al viewport y singleton (sin React).
2. [`src/stores/window-store.ts`](../src/stores/window-store.ts) y [`src/stores/settings-store.ts`](../src/stores/settings-store.ts) — Adaptadores delgados de Zustand; las preferencias visuales persisten mediante `KeyValueStorage` (`BrowserStorage` en cliente, `MemoryStorage` en pruebas).
3. [`src/config/apps.ts`](../src/config/apps.ts) — Registro abierto/cerrado (OCP) de aplicaciones con carga perezosa `import()`.
4. [`src/features/desktop/`](../src/features/desktop/README.md), [`src/features/window/`](../src/features/window/README.md) y [`src/features/taskbar/`](../src/features/taskbar/README.md) — Escritorio con el fondo del valle, marcos de ventana accesibles con Pointer Events y barra de tareas con nombres visibles.
5. [`src/app/page.tsx`](../src/app/page.tsx) y [`src/app/OsRoot.tsx`](../src/app/OsRoot.tsx) — _Composition root_ que carga el contenido en el servidor, inyecta `BrowserStorage` y sincroniza `data-theme`, `data-accent` y `lang`.

## 5. Apps principales de contenido (Fase 3)

Todas consumen exclusivamente `usePortfolioContent()` y los selectores de `src/core/content/selectors.ts`, sin datos del CV escritos a mano:

1. [`src/features/apps/about/index.tsx`](../src/features/apps/about/index.tsx) — Perfil, disponibilidad, áreas de enfoque e idiomas con accesos directos a Proyectos, Hoja de vida y Contacto.
2. [`src/features/apps/projects/index.tsx`](../src/features/apps/projects/index.tsx) — Galería dividida en destacados/resto, buscador, filtro por tecnología, vista de detalle ([`ProjectDetail.tsx`](../src/features/apps/projects/ProjectDetail.tsx)) y apertura directa por `props.projectSlug`.
3. [`src/features/apps/resume/index.tsx`](../src/features/apps/resume/index.tsx) y [`scripts/generate-cv-pdf.ts`](../scripts/generate-cv-pdf.ts) — Currículum completo y generación automática del PDF en `prebuild`.
4. [`src/features/apps/contact/index.tsx`](../src/features/apps/contact/index.tsx) — Copia rápida de correo con `aria-live`, respaldo `mailto:` y perfiles externos seguros.

## 6. Experiencia de SO y usabilidad guiada (Fase 4)

1. [`src/stores/session-store.ts`](../src/stores/session-store.ts) y [`src/stores/notifications-store.ts`](../src/stores/notifications-store.ts) — Ciclo de vida de sesión (`boot` → `login` → `desktop`), menú de inicio, `welcomeSeen` persistido vía `KeyValueStorage`, recorrido de 4 pasos y cola de notificaciones (máximo 3 visibles).
2. [`src/features/boot/`](../src/features/boot/README.md), [`src/features/login/`](../src/features/login/README.md) y [`src/features/notifications/`](../src/features/notifications/README.md) — Arranque saltable (una vez por sesión, `?skip=1`, `prefers-reduced-motion`), acceso de invitado sin contraseña con botón de Modo reclutador y toasts `aria-live="polite"`.
3. [`src/core/search/search-index.ts`](../src/core/search/search-index.ts) y [`src/features/start-menu/`](../src/features/start-menu/README.md) — Motor puro de búsqueda insensible a tildes/mayúsculas sobre apps, proyectos y habilidades, conectado al menú de inicio y al atajo `Ctrl + K`.
4. [`src/features/onboarding/`](../src/features/onboarding/README.md) y [`src/features/apps/help/`](../src/features/apps/help/README.md) — Tarjeta de Bienvenida de primera visita con 4 botones grandes, recorrido guiado saltable/repetible, pista por inactividad y app Ayuda alimentada desde `content/site-guide.json`.
5. [`src/features/apps/settings/index.tsx`](../src/features/apps/settings/index.tsx) y [`src/features/desktop/DesktopBackground.tsx`](../src/features/desktop/DesktopBackground.tsx) — Tema claro/oscuro/sistema, 5 acentos AA, 3 fondos (`telemetry`, `aurora`, `minimal`), interruptor de animaciones, idioma y acciones rápidas.

## 7. Responsive, shell móvil y modo tablet (Fase 5)

1. [`src/core/window-manager/shell-mode.ts`](../src/core/window-manager/shell-mode.ts) — Regla pura `resolveShellMode(width, isCoarsePointer)` que decide entre `'mobile'`, `'tablet'` y `'desktop'`.
2. [`src/shared/hooks/useMediaQuery.ts`](../src/shared/hooks/useMediaQuery.ts) y [`src/shared/hooks/useShellMode.ts`](../src/shared/hooks/useShellMode.ts) — Hooks con `useSyncExternalStore` que evitan _hydration mismatch_ devolviendo `null` antes de montar en cliente.
3. [`src/features/mobile-shell/`](../src/features/mobile-shell/README.md) — Shell móvil dedicado con cabecera (fecha, ayuda «?» y tema), tarjeta de perfil, cuadrícula de apps, dock inferior fijo de 4 apps y vistas a pantalla completa con integración de `window.history` (botón atrás).
4. [`src/stores/window-store.ts`](../src/stores/window-store.ts), [`src/features/window/WindowLayer.tsx`](../src/features/window/WindowLayer.tsx) y [`src/features/window/WindowFrame.tsx`](../src/features/window/WindowFrame.tsx) — En modo tablet (`768–1023 px`, o `1024 px` táctil) las ventanas abren maximizadas por defecto (`preferMaximized`), se oculta el tirador de redimensionamiento y los controles suben a `44 × 44 px`.

## 8. Asistente IA (Fase 6)

1. [`src/core/chat/`](../src/core/chat/) — Tipos, esquemas Zod (`MAX_CHAT_HISTORY = 12`, `MAX_CHAT_MESSAGE_LENGTH = 800`), contratos `ChatModel` / `RateLimiter`, `buildKnowledgeBase` (con snapshot), `buildSystemPrompt` (7 reglas + acciones `[[OPEN_APP:...]]`) y `ChatService`.
2. [`src/infrastructure/chat/`](../src/infrastructure/chat/) y [`src/infrastructure/rate-limit/`](../src/infrastructure/rate-limit/) — `WorkersAiChatModel` (producción), `AnthropicChatModel`, `FakeChatModel`, `MemoryRateLimiter`, `DurableObjectRateLimiter` (REST) y fábrica `createChatService`.
3. [`src/app/api/chat/route.ts`](../src/app/api/chat/route.ts) — Endpoint `POST /api/chat` en streaming con códigos `200`, `400`, `429` (`Retry-After`) y `500`.
4. [`src/features/apps/assistant/`](../src/features/apps/assistant/README.md) — UI con chips sugeridos, `SafeMarkdown` (sin HTML crudo), `aria-live="polite"`, reintentos y ejecución segura de acciones `open_app`.
5. [`evals/run-evals.ts`](../evals/run-evals.ts) y los [ADR 0003](adr/0003-chatbot-contexto.md) y [0006](adr/0006-workers-ai.md).

## 9. Ruta `/cv`, Modo reclutador, SEO y extras (Fases 7–9)

1. [`src/features/cv-document/`](../src/features/cv-document/README.md) y [`src/app/cv/page.tsx`](../src/app/cv/page.tsx) — Hoja de vida SSR imprimible (`@media print`) con soporte `?lang=es|en` reutilizada por [`src/features/recruiter/`](../src/features/recruiter/README.md).
2. El icono de la pestaña ([`src/app/icon.svg`](../src/app/icon.svg), con sus copias `favicon.ico` y `apple-icon.png`), [`src/app/opengraph-image.tsx`](../src/app/opengraph-image.tsx), [`src/app/sitemap.ts`](../src/app/sitemap.ts), [`src/app/robots.ts`](../src/app/robots.ts) y JSON-LD `Person` en [`src/app/layout.tsx`](../src/app/layout.tsx).
3. [`src/core/terminal/`](../src/core/terminal/) y [`src/features/apps/terminal/`](../src/features/apps/terminal/README.md) — Comandos extensibles (OCP), historial y autocompletado.
4. [`src/core/achievements/`](../src/core/achievements/), [`src/stores/achievements-store.ts`](../src/stores/achievements-store.ts) y [`src/features/apps/achievements/`](../src/features/apps/achievements/README.md) — Motor puro de logros y XP.
5. [`src/app/api/contact/route.ts`](../src/app/api/contact/route.ts) — Endpoint opcional de contacto con Zod, honeypot y rate limit.

## El fondo de Medellín

1. [`src/shared/ui/valley/ValleyScene.tsx`](../src/shared/ui/valley/ValleyScene.tsx) — Une los planos de la escena: cielo, texto gigante, montañas, centro y metro.
2. [`src/shared/ui/valley/valley-geometry.ts`](../src/shared/ui/valley/valley-geometry.ts) — Montañas, barrios y edificios calculados con una semilla fija.
3. [`src/shared/lib/medellin-moment.ts`](../src/shared/lib/medellin-moment.ts) — Traduce la hora de Colombia a amanecer, día, atardecer o noche.
4. [`src/app/globals.css`](../src/app/globals.css) — Colores de cada momento, movimiento y ajustes por proporción de pantalla.

## Cloudflare

1. [`worker/index.ts`](../worker/index.ts) — Entrada del Worker.
2. [`src/core/rate-limit/`](../src/core/rate-limit/) y [`worker/rate-limit-counter.ts`](../worker/rate-limit-counter.ts) — La regla de los límites y el contador global que la aplica.
3. [`src/infrastructure/http/request-guards.ts`](../src/infrastructure/http/request-guards.ts) — Protecciones de los endpoints.
4. [`docs/DESPLIEGUE.md`](DESPLIEGUE.md) — Cómo se publica.
