# AGENTS.md

Instrucciones para cualquier agente de IA que trabaje en este repositorio (Claude Code, Antigravity u otros).
**Lee este archivo completo antes de tocar código.** Si una petición del usuario contradice las reglas de arquitectura, Git, contenido, asistente o seguridad (secciones 4, 9, 10, 11 y 13), pregunta antes de actuar: son difíciles de revertir o afectan a producción. En lo demás, sigue la petición y avisa qué regla cambia.

## 1. Qué es este proyecto

Portafolio profesional de **Juan José Jaramillo Mora** con forma de sistema operativo de escritorio en el navegador ("JuanjoOS"). Tiene arranque, login de invitado, escritorio, ventanas, barra de tareas, menú de inicio, apps (Sobre mí, Proyectos, Currículum, Contacto, Asistente IA, Ayuda, Terminal, Configuración, Logros), un shell móvil propio y una ruta `/cv` para reclutadores.

El repositorio es **público y lo revisan entrevistadores técnicos**: la calidad del código, las pruebas y el historial de Git son parte del producto.

Dos principios guían todo:
1. **El sitio se entiende solo.** Lo usan personas sin conocimientos técnicos. Si algo necesita explicación para usarse, hay que rediseñarlo (sección 7).
2. **El código se entiende solo.** Quien clone el repo debe entender qué hace cada parte sin preguntar. Los comentarios y README son obligatorios (sección 6).

Documentos clave:
- `docs/PLAN_IMPLEMENTACION.md`: especificación maestra (qué y por qué). Fases y tareas con IDs.
- `docs/PROGRESS.md`: estado actual y siguiente tarea. **Fuente de verdad del avance.**
- `docs/adr/`: decisiones de arquitectura.
- `docs/ACTUALIZAR_CV.md`: cómo actualizar el contenido.

## 2. Protocolo de sesión (OBLIGATORIO)

Juan alterna entre Claude Code y Antigravity, así que el contexto **no** se conserva entre sesiones. Todo debe quedar escrito.

**Al empezar:**
1. `git status`. Confirma que estás en `dev/Juanjo` (o en una rama `feat/*` que salga de ella). **Nunca trabajes en `main`.**
2. `git pull` y, si `main` tiene commits que `dev/Juanjo` no tiene, `git merge origin/main`.
3. Lee `docs/PROGRESS.md` y toma la **siguiente tarea pendiente** (o la que indique Juan). Lee su sección en el plan.
4. Si quedó una tarea "en progreso", termínala antes de empezar otra.

**Durante:**
- Una tarea a la vez, en pasos pequeños y verificables.
- Escribe o actualiza las pruebas **junto** al código (en `src/core` se prefiere TDD).

**Al terminar (aunque la sesión se corte a medias):**
1. Ejecuta las verificaciones de la sección 5.
2. Actualiza `docs/PROGRESS.md`: estado de la tarea, qué se hizo, decisiones, problemas pendientes y **siguiente paso concreto**.
3. Haz commit con Conventional Commits. Si la tarea quedó incompleta, no uses commits `wip`: haz commit solo de la parte que ya pasa las verificaciones y documenta lo pendiente en `PROGRESS.md`.
4. Haz `git push` a `dev/Juanjo` solo si Juan lo pidió o lo tiene autorizado en la sesión.

## 3. Comandos

> Entorno de Juan: **Windows 11, PowerShell, VS Code**. Todos los scripts deben funcionar en Windows y en Linux (CI). Escribe los scripts en Node/TypeScript, nunca en bash. No uses `rm -rf`, `export` ni `&&` en scripts de `package.json` si no son portables (usa `rimraf`, `cross-env` o scripts `.ts`).

```bash
pnpm install              # instalar dependencias
pnpm dev                  # servidor de desarrollo (http://localhost:3000/?skip=1 salta el arranque)
pnpm build                # build de producción (incluye prebuild: validar contenido y generar PDF)
pnpm start                # servir el build
pnpm lint                 # ESLint (incluye reglas de arquitectura)
pnpm format               # Prettier (escribe)
pnpm format:check         # Prettier (solo verifica)
pnpm typecheck            # tsc --noEmit
pnpm test                 # Vitest (unitarias, componentes, integración)
pnpm test:watch
pnpm test:coverage        # con umbrales: falla si baja la cobertura
pnpm test:e2e             # Playwright (desktop + mobile)
pnpm test:e2e --project=desktop
pnpm content:validate     # valida content/*.json
pnpm docs:check           # verifica comentarios de cabecera y README por carpeta
pnpm content:schemas      # regenera content/schemas/*.json
pnpm cv:pdf               # genera el PDF del CV
pnpm cf:build             # build para Cloudflare Workers (OpenNext)
pnpm cf:preview           # sirve ese build en local, como en producción
pnpm evals                # evals del chatbot (usa la API real; cuesta dinero: solo si Juan lo pide)
```

## 4. Arquitectura (reglas no negociables)

```
src/app            → rutas Next.js. Composition root: aquí se eligen implementaciones concretas.
src/config         → site.ts (nombre del SO, URL), apps.ts (registro de apps).
src/core           → dominio PURO en TypeScript. Sin React, sin Next, sin fetch, sin window.
src/infrastructure → implementaciones de interfaces de core (Anthropic, Durable Objects, storage, JSON).
worker/            → entrada del Worker de Cloudflare y su contador de límites.
src/stores         → Zustand como adaptadores delgados sobre la lógica de core.
src/features       → UI por funcionalidad (desktop, taskbar, window, apps/*, mobile-shell…).
src/shared         → UI base, hooks e i18n reutilizables.
content/           → TODO el contenido del CV y del sitio (JSON validado con Zod).
```

1. **`src/core` no importa** nada de React, Next.js, `features`, `stores` ni `infrastructure`. ESLint lo bloquea: no desactives la regla.
2. **Contenido fuera del código.** Ningún componente tiene texto del CV escrito a mano (nombres, proyectos, fechas, tecnologías, enlaces). Todo sale de `content/` mediante `ContentRepository` y sus selectores. Los textos de interfaz ("Cerrar", "Buscar") van en `src/shared/i18n`.
3. **Registro de apps (Abierto/Cerrado).** Para agregar una app: crea `src/features/apps/<app>/`, exporta un componente por defecto y agrega **una** entrada en `src/config/apps.ts`. No modifiques el gestor de ventanas, la barra, el menú ni el shell móvil para eso. Lo mismo aplica a los comandos de la terminal y a los logros.
4. **Inversión de dependencias.** Las dependencias externas se usan a través de interfaces de `core` (`ChatModel`, `RateLimiter`, `KeyValueStorage`, `ContentRepository`) y se inyectan. Nada de `new Anthropic()` dentro de un componente o de `ChatService`.
5. **Features aisladas.** Una feature no importa archivos internos de otra; solo de su `index.ts`. Lo compartido sube a `shared` o `core`.
6. **Apps con carga perezosa.** Cada app se carga con `import()` dinámico desde el registro.
7. **SOLID con criterio:** funciones y componentes pequeños con una sola responsabilidad, interfaces pequeñas, composición sobre herencia. **No** crees abstracciones "por si acaso" (YAGNI). Si dudas, elige lo más simple que respete las reglas anteriores.

Si una tarea parece exigir romper una de estas reglas, **detente y explica por qué** en lugar de hacerlo. Si la regla debe cambiar, se propone un ADR.

## 5. Calidad: verificaciones antes de cada commit

Todas deben pasar. No uses `--no-verify` ni desactives reglas o pruebas para que pasen.

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm content:validate && pnpm docs:check
```

Si tocaste UI, rutas o flujos: además `pnpm build` y `pnpm test:e2e`.

**Excepción: cambios solo visuales o de textos** (sin lógica, rutas ni flujos). Basta con `pnpm typecheck`, `pnpm build` y una revisión en el navegador, en celular y computador. `pnpm test` no hace falta correrlo aparte: el hook de push (`.husky/pre-push`) siempre lo ejecuta, y tampoco se salta aquí. El resto lo corre el CI.

### Definition of Done
- Cumple los criterios de aceptación de la tarea del plan.
- Tiene pruebas nuevas o actualizadas, y la cobertura no baja (≥ 80 % en `src/core` y `src/features`).
- La UI está revisada en 390 px y 1440 px, en tema claro y oscuro, y funciona solo con teclado.
- Sin `any` injustificado, sin `console.log`, sin `// @ts-ignore` ni `eslint-disable` sin un comentario que explique el motivo.
- Comentarios de cabecera, TSDoc y README de carpeta al día (sección 6).
- Si toca la UI: cumple la sección 7 (textos sin jerga, estados con salida, nada que requiera instrucciones).
- Documentación actualizada (ADR si hubo decisión, `ACTUALIZAR_CV.md` si cambió el formato del contenido).
- `docs/PROGRESS.md` actualizado.

## 6. Convenciones de código

- **TypeScript `strict`**. Tipa los retornos de funciones públicas. Prefiere `type` para datos y `interface` para contratos implementables.
- Los tipos del contenido se **infieren de Zod** (`z.infer<typeof ProjectSchema>`). No dupliques tipos a mano.
- **Nombres:** archivos en `kebab-case.ts`, componentes React en `PascalCase.tsx`, hooks como `useAlgo.ts`, constantes en `UPPER_SNAKE_CASE`.
- Código e identificadores en **inglés**. Comentarios, commits, Pull Requests (título, descripción y respuestas), contenido, UI (vía i18n) y documentación en **español**.
- Componentes funcionales. Si un componente pasa de unas 150 líneas, divídelo.
- Estilos con Tailwind y tokens (`var(--accent)`, etc.). Nada de colores sueltos fuera de los tokens.
- Sin dependencias nuevas sin justificarlas en el commit o en un ADR. Prefiere la plataforma (Pointer Events, `Intl`, `matchMedia`) antes que una librería.
- Errores: valida en los bordes con Zod y devuelve mensajes útiles. No te tragues errores en silencio.
- Comentarios y documentación: ver la sección 6.1, es obligatoria.


### 6.1 Comentarios humanizados y código autoexplicativo (OBLIGATORIO)

Escribe pensando en alguien que clona el repo sin conocer el proyecto. Detalle completo y ejemplos en `docs/PLAN_IMPLEMENTACION.md`, sección 5.4.

- **Idioma y tono:** comentarios en **español**, con frases completas y naturales, como si le explicaras el código a un compañero. Nada telegráfico ("fix z-index") ni robótico.
- **Cabecera en cada archivo** de `src/`, `scripts/` y `e2e/`: qué hace el archivo, quién lo usa y lo que no sea evidente.
- **TSDoc en todo lo exportado** (funciones, componentes, hooks, tipos, interfaces): qué hace en palabras humanas, `@param`, `@returns` y `@example` cuando ayude.
- **Comentarios internos solo donde la lógica no es obvia**, explicando el **por qué** (una decisión, una limitación del navegador, un caso borde). No repitas lo que el código ya dice.
- **README.md por carpeta** (principales, cada feature y cada app): qué hay, para qué sirve y por dónde empezar.
- **Nombres de pruebas en español**, como frases de comportamiento: `it('restaura la ventana si estaba minimizada')`.
- **Si cambias el código, cambia su comentario y su README.** Un comentario desactualizado es peor que ninguno.
- Cuando agregues algo que otro querrá repetir (una app, un comando, un logro), añade o actualiza la receta en `docs/RECETAS.md`. Si cambia un flujo importante, actualiza `docs/GUIA_DEL_CODIGO.md`.

## 7. Usabilidad: el sitio se entiende solo

Detalle completo en `docs/PLAN_IMPLEMENTACION.md`, sección 3.5. Reglas para cualquier cambio de interfaz:

- **Lenguaje cotidiano, sin jerga.** "Hoja de vida", "Entrar", "Cerrar", "Preparando el portafolio…". Los términos técnicos solo en zonas para público técnico (Terminal). Todos los textos pasan por `src/shared/i18n`.
- **Un solo clic** abre las apps. Los íconos llevan **siempre** su nombre visible.
- **Controles de ventana grandes, con tooltip** y con el botón cerrar siempre visible. La barra de tareas muestra ícono y nombre de cada ventana.
- **Nunca una pantalla en blanco ni un callejón sin salida:** cada estado vacío, de carga o de error explica qué pasa y ofrece qué hacer (por ejemplo, ver la hoja de vida o contactar a Juan).
- **"Ver hoja de vida" y la ayuda ("?") siempre a la vista**, en escritorio y en móvil.
- **No rompas la Bienvenida, el recorrido guiado ni la pista por inactividad.** Si agregas una app o cambias la navegación, actualiza el recorrido, la app Ayuda y `content/site-guide.json` (el asistente usa ese archivo para explicar el sitio).
- **Prueba mental antes de terminar:** "¿Una persona que nunca usó un computador de escritorio sabría qué hacer aquí sin que nadie le explique?". Si la respuesta es no, ajusta el diseño.

## 8. Pruebas

| Qué | Dónde | Herramienta |
|---|---|---|
| Lógica pura | `src/core/**/*.test.ts` (junto al archivo) | Vitest |
| Componentes | `src/features/**/*.test.tsx` | Vitest + Testing Library |
| API | `src/app/api/**/*.test.ts` | Vitest con `FakeChatModel` |
| Flujos completos | `e2e/*.spec.ts` | Playwright (`desktop` y `mobile`) |
| Accesibilidad | dentro de cada `e2e/*.spec.ts` | `@axe-core/playwright` |

- En pruebas usa `src/test/factories.ts` para crear datos; **no dependas del CV real** (cambia con el tiempo).
- Selecciona elementos por rol o texto accesible (`getByRole`). Usa `data-testid` solo si no hay alternativa.
- Prohibido `waitForTimeout` o `sleep` en E2E: espera por estados (`toBeVisible`, `toHaveURL`).
- Las E2E usan `?skip=1` para saltar el arranque y `CHAT_PROVIDER=fake`. **El CI nunca llama a la API real.**
- Un bug corregido viene acompañado de una prueba que lo reproduce.
- Nombres de `describe` e `it` en español, describiendo el comportamiento (sección 6.1).

## 9. Git

- **Rama de trabajo:** `dev/Juanjo`. Ramas opcionales `feat/<tema>` o `fix/<tema>` salen de `dev/Juanjo` y vuelven a ella.
- **`main` es producción.** Solo recibe cambios por **Pull Request desde `dev/Juanjo`** con todos los checks en verde. Ningún agente hace commit, push ni merge en `main`, ni aprueba o fusiona PRs: eso lo hace siempre Juan.
- **Prohibido:** `git push --force` (a cualquier rama compartida), `git reset --hard` sobre trabajo sin respaldo, reescribir historial ya subido, `--no-verify`.
- El PR `dev/Juanjo → main` se fusiona con **merge commit** (no squash). Después: `git checkout dev/Juanjo && git pull origin main`.
- **Conventional Commits** con la descripción en español: `tipo(alcance): descripción en imperativo`. El tipo y el alcance se quedan en inglés porque los valida commitlint. Los títulos de los PR siguen el mismo formato.
  - Tipos: `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `perf`, `build`, `ci`, `chore`, `content`.
  - Alcances: `core`, `wm`, `desktop`, `taskbar`, `start-menu`, `mobile`, `about`, `resume`, `projects`, `contact`, `assistant`, `terminal`, `settings`, `achievements`, `content`, `ci`, `deps`, `docs`.
  - Ejemplos: `feat(wm): ajusta las ventanas al cambiar el tamaño de la pantalla` · `content: actualiza la descripción de BrushyAI` · `test(assistant): cubre la respuesta al llegar al límite`.
- Commits pequeños y atómicos: un commit = un cambio con sentido que deja el repo en verde.

## 10. Contenido y CV

- Para cambiar datos de Juan, edita **solo** `content/*.json` y ejecuta `pnpm content:validate`.
- Nunca inventes datos de Juan (fechas, empresas, cifras, tecnologías). Si falta algo, deja `"TODO(juan): ..."` en el texto y anótalo en `PROGRESS.md`. El validador avisa de los `TODO` pendientes.
- Las imágenes de proyectos van en `public/projects/<slug>/` en formato WebP.
- `content/schemas/` y `public/cv/*.pdf` son **generados**: no los edites a mano.

## 11. Asistente IA (chatbot)

- La clave `ANTHROPIC_API_KEY` vive **solo en el servidor**. Nunca uses `NEXT_PUBLIC_` para secretos, ni la registres en logs, ni la escribas en archivos del repo.
- El conocimiento del bot se genera desde `content/` con `knowledge-base.ts`. No escribas datos de Juan a mano en el prompt.
- Cambios en `system-prompt.ts` o `knowledge-base.ts`: actualiza el snapshot de forma consciente (revisa el diff) y avisa a Juan que conviene correr `pnpm evals`.
- Mantén las protecciones: validación Zod, límites de longitud e historial, rate limit, tope diario y `max_tokens` acotado.

## 12. Responsive y accesibilidad

- Breakpoints: `< 768` shell móvil · `768–1023` escritorio táctil (ventanas maximizadas) · `≥ 1024` escritorio completo.
- Usa `dvh` en lugar de `vh`. Objetivos táctiles ≥ 44 × 44 px. Respeta `safe-area-inset`.
- Respeta `prefers-reduced-motion`.
- Todo es operable con teclado y tiene foco visible. Usa roles y `aria-label` correctos. Las ventanas son `role="dialog"` no modales.
- Contraste AA en ambos temas y con todos los colores de acento.

## 13. Seguridad

- Valida con Zod toda entrada externa (API, contenido, parámetros de URL).
- Renderiza el Markdown del chat sin HTML crudo.
- Enlaces externos con `rel="noopener noreferrer"`.
- No incluyas `<iframe>` de sitios de terceros; usa capturas.
- No desactives la CSP ni las cabeceras de seguridad para "hacer que funcione".

## 14. Cuándo detenerse y preguntar a Juan

- Antes de agregar una dependencia grande o cambiar el stack.
- Si la tarea exige romper una regla de la sección 4.
- Si un cambio de interfaz obliga a explicar al usuario cómo usarlo: propón una alternativa más simple antes de implementarlo.
- Si faltan datos personales (no los inventes).
- Antes de cualquier acción sobre `main`, de cambiar workflows de deploy o secretos, o de borrar archivos que no creaste en la sesión.
- Si las pruebas existentes fallan por motivos ajenos a tu tarea: repórtalo en `PROGRESS.md` en lugar de "arreglarlas" quitándolas.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
