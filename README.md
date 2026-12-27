# JuanjoOS · Portafolio Interactivo

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?logo=next.js)
![React](https://img.shields.io/badge/React-19.3-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06b6d4?logo=tailwindcss)
![Tests](https://img.shields.io/badge/Tests-Vitest_%2B_Playwright-10b981)

Portafolio profesional de **Juan José Jaramillo Mora** (Ingeniería de Sistemas y Computación, Universidad EIA — Medellín, Colombia) con experiencia de sistema operativo de escritorio en el navegador, shell móvil nativo, ruta `/cv` imprimible en SSR y asistente IA con streaming.

![Escritorio de JuanjoOS al atardecer: el nombre Juan José asoma detrás de las montañas de Medellín](public/projects/juanjo-os/cover.webp)

> **Principio rector:** el sitio se entiende solo para visitantes no técnicos y el código se entiende solo para entrevistadores e ingenieros.

## Características principales

- **Medellín como fondo:** el Valle de Aburrá con el Coltejer, el metrocable y el metro, dibujado en SVG. El cielo cambia con la hora real de la ciudad y el nombre asoma detrás de las montañas.
- **Escritorio interactivo (`JuanjoOS`):** arranque saltable (una vez por sesión), login de invitado sin contraseña, ventanas arrastrables/redimensionables acotadas al viewport, barra de tareas con nombres visibles, menú de inicio con buscador rápido (`Ctrl + K`), notificaciones y guía de primera visita + app **Ayuda**.
- **Shell móvil y modo tablet:** `< 768 px` activa `MobileShell` (cuadrícula táctil, dock inferior de 4 apps, vistas a pantalla completa e integración con el botón atrás del navegador); `768–1023 px` abre ventanas maximizadas sin tirador de redimensionamiento y con controles de `44 × 44 px`.
- **Apps conectadas 100 % a `content/*.json`:** Sobre mí, Proyectos (filtros, buscador y detalle por `slug`), Hoja de vida (con descarga PDF real), Contacto (copia rápida, `mailto:` y formulario opcional con honeypot), Asistente IA, Ayuda, Configuración, **Terminal** interactiva (`help`, `whoami`, `ls projects`, `cat <slug>`, `open`, `skills`, `contact`, `theme`, `history`, `clear`) y **Logros / XP**.
- **Ruta `/cv` y Modo reclutador:** versión SSR sin JavaScript obligatorio, imprimible (`@media print`), bilingüe (`/cv?lang=es|en`), imagen Open Graph dinámica, `sitemap.xml`, `robots.txt` y JSON-LD `Person`.
- **Asistente IA con inversión de dependencias:** base de conocimiento generada desde `content/*.json` (con prueba de _snapshot_), protección contra _prompt injection_, validación Zod, rate limit por IP + tope diario global, Markdown seguro sin HTML crudo, acciones acotadas `[[OPEN_APP:...]]` y proveedor `fake` para pruebas y CI sin costo.
- **Idiomas y temas:** español e inglés (`ES / EN`), tema oscuro (el valle de noche), tema claro (el valle de día), modo sistema, 5 colores de acento calibrados WCAG AA, 3 fondos y respeto a `prefers-reduced-motion`.

## Arquitectura por capas

```mermaid
flowchart TD
  App["src/app (Next.js App Router + Composition Root)"] --> Features["src/features (UI por dominio y apps perezosas)"]
  App --> Infra["src/infrastructure (JSON, Storage, Workers AI/Anthropic/Fake, Durable Objects/Memory)"]
  Features --> Stores["src/stores (Zustand delgado)"]
  Features --> Shared["src/shared (i18n, hooks, UI base)"]
  Stores --> Core["src/core (Dominio puro TS sin React/Next)"]
  Infra --> Core
  Infra --> Content["content/*.json (Validado con Zod)"]
```

- Fronteras verificadas automáticamente con `eslint-plugin-boundaries` (`src/core` es 100 % puro).
- Cada archivo lleva cabecera JSDoc en español, TSDoc en lo exportado y `README.md` por carpeta (`pnpm docs:check`).
- Decisiones de arquitectura documentadas en:
  - [ADR 0001: Stack tecnológico](docs/adr/0001-stack.md)
  - [ADR 0002: Contenido como datos](docs/adr/0002-contenido-como-datos.md)
  - [ADR 0003: Contexto y seguridad del Asistente IA](docs/adr/0003-chatbot-contexto.md)
  - [ADR 0004: Identidad visual «Valle de Aburrá»](docs/adr/0004-identidad-visual-valle.md)
  - [ADR 0005: Cloudflare Workers con OpenNext](docs/adr/0005-cloudflare-workers.md)
  - [ADR 0006: Workers AI como modelo del asistente](docs/adr/0006-workers-ai.md)

## Cómo ejecutarlo localmente

```bash
pnpm install
cp .env.example .env.local   # opcional; por defecto usa CHAT_PROVIDER=fake
pnpm dev                     # http://localhost:3000/?skip=1 salta el arranque
```

## Scripts de calidad y pruebas

```bash
pnpm format:check     # verifica formato Prettier
pnpm lint             # ESLint + boundaries + JSDoc + jsx-a11y
pnpm typecheck        # TypeScript estricto
pnpm test:coverage    # Vitest (umbrales ≥ 80 % en src/core y src/features)
pnpm content:validate # valida content/*.json y activos en public/
pnpm docs:check       # valida cabeceras y README.md por carpeta
pnpm build            # genera PDFs del CV y build de producción
pnpm test:e2e         # Playwright en escritorio + móvil + axe-core
pnpm evals            # evals del asistente con el modelo real (gasta cupo de Workers AI)
pnpm cf:preview       # corre el build de Cloudflare en local (antes: pnpm cf:build)
```

## Documentación útil

- [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)
- [docs/GUIA_DEL_CODIGO.md](docs/GUIA_DEL_CODIGO.md)
- [docs/ACTUALIZAR_CV.md](docs/ACTUALIZAR_CV.md)
- [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md)
- [docs/RECETAS.md](docs/RECETAS.md)
- [docs/PROGRESS.md](docs/PROGRESS.md)
- [SECURITY.md](SECURITY.md)
