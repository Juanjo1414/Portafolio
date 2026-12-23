# JuanjoOS — Portafolio interactivo de Juan José Jaramillo Mora

Portafolio profesional con experiencia de sistema operativo de escritorio en el navegador, diseñado con arquitectura por capas, principios SOLID, contenido separado del código como fuente única de verdad y controles de seguridad desde el primer día.

> **Autor:** Juan José Jaramillo Mora — Estudiante de 7.º semestre de Ingeniería de Sistemas y Computación (Universidad EIA, Medellín, Colombia). Enfoque en programación, datos, DevOps, nube e inteligencia artificial.

## Puesta en marcha en 5 minutos

### Requisitos

- **Node.js 24 LTS** (ver `.nvmrc`)
- **pnpm 10+** (`corepack enable` o instalación global)

### Instalación y ejecución local

```bash
git clone <url-del-repositorio>
cd "JuanjoOS - Portafolio"
cp .env.example .env.local
pnpm install
pnpm dev
```

Abre `http://localhost:3000` (o `http://localhost:3000/?skip=1` para saltar la pantalla de arranque cuando esté activa).

## Comandos principales

| Comando                             | Qué hace                                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm dev`                          | Inicia el servidor de desarrollo local                                                    |
| `pnpm build`                        | Genera el build de producción                                                             |
| `pnpm start`                        | Sirve el build de producción                                                              |
| `pnpm lint`                         | Ejecuta ESLint (incluye reglas de arquitectura por capas y JSDoc)                         |
| `pnpm format` / `pnpm format:check` | Formatea o verifica el formato con Prettier + plugin de Tailwind                          |
| `pnpm typecheck`                    | Verifica tipos con TypeScript `strict`                                                    |
| `pnpm test` / `pnpm test:coverage`  | Ejecuta Vitest (unitarias, componentes e integración) con umbrales del 80 %               |
| `pnpm test:e2e`                     | Ejecuta pruebas Playwright en escritorio (`1440×900`) y móvil (`Pixel 7`) con axe-core    |
| `pnpm docs:check`                   | Verifica que todos los archivos tengan cabecera explicativa y cada carpeta su `README.md` |

## Mapa del repositorio

- [`src/`](src/README.md) — Código fuente organizado por capas:
  - [`src/core/`](src/core/README.md) — Dominio puro en TypeScript (sin React, sin Next.js, sin I/O).
  - [`src/infrastructure/`](src/infrastructure/README.md) — Implementaciones concretas (JSON, storage, Anthropic, Upstash).
  - [`src/stores/`](src/stores/README.md) — Adaptadores delgados de Zustand sobre `core/`.
  - [`src/features/`](src/features/README.md) — Módulos de interfaz aislados por funcionalidad y apps.
  - [`src/shared/`](src/shared/README.md) — Componentes UI base, hooks, utilidades e i18n.
- [`content/`](content/README.md) — Fuente única de verdad del CV y el portafolio (JSON validado con Zod).
- [`scripts/`](scripts/README.md) — Scripts portables (Windows/Linux) de validación, esquemas y PDF.
- [`e2e/`](e2e/README.md) — Pruebas end-to-end y smoke post-deploy con Playwright.

## Documentación técnica

- [Arquitectura y SOLID](docs/ARQUITECTURA.md) — Capas, dependencias permitidas y seguridad.
- [Guía de recorrido del código](docs/GUIA_DEL_CODIGO.md) — Por dónde empezar a leer cada flujo.
- [Recetas prácticas](docs/RECETAS.md) — Cómo añadir contenido, una app, un comando o un logro.
- [Decisiones de arquitectura (ADRs)](docs/adr/0001-stack.md) — Registro del stack y decisiones clave.
- [Plan de implementación](docs/PLAN_IMPLEMENTACION.md) y [Progreso](docs/PROGRESS.md).
