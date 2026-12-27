# Arquitectura de JuanjoOS

JuanjoOS sigue una **arquitectura por capas** inspirada en Clean Architecture y aplicada con criterio pragmático (SOLID sin sobreingeniería).

## Capas y flujo de dependencias

```mermaid
flowchart TD
    APP["src/app<br/>(rutas Next.js · composition root)"] --> FEAT["src/features<br/>(UI aislada por funcionalidad)"]
    APP --> INFRA["src/infrastructure<br/>(JSON, storage, Workers AI, Durable Objects)"]
    APP --> CFG["src/config<br/>(site.ts · registro de apps)"]
    FEAT --> STORES["src/stores<br/>(Zustand: adaptadores delgados)"]
    FEAT --> SHARED["src/shared<br/>(UI base, hooks, i18n)"]
    STORES --> CORE["src/core<br/>(dominio puro: tipos, reglas, contratos)"]
    FEAT --> CORE
    INFRA --> CORE
    CONTENT[("content/*.json")] --> INFRA
```

### Reglas verificadas mecánicamente por ESLint

`eslint.config.mjs` usa `eslint-plugin-boundaries` v7 (`boundaries/dependencies`) y `no-restricted-imports` para impedir desviaciones:

1. **`src/core/` es 100 % puro:** no importa React, Next.js, Zustand, `features`, `stores`, `infrastructure` ni `app`.
2. **`src/infrastructure/` implementa contratos de `src/core/`:** nunca se instancia directamente desde un componente React.
3. **`src/app/` es el único _composition root_:** aquí se decide si el asistente usa `WorkersAiChatModel`, `AnthropicChatModel` o `FakeChatModel`, o qué `RateLimiter` inyectar.
4. **Aislamiento entre features:** una feature solo puede importar de otra a través de su `index.ts` público. Lo compartido asciende a `src/shared/` o `src/core/`.

## Principios SOLID en la práctica

- **SRP (Responsabilidad única):** el cálculo de ventanas (`window-manager.ts`), su estado en React (`window-store.ts`), los gestos de arrastre (`useDraggable`) y el marco visual (`WindowFrame`) viven separados.
- **OCP (Abierto/Cerrado):** agregar una nueva app, un comando de terminal o un logro consiste en registrar un nuevo módulo en su registro (`src/config/apps.ts`, etc.) sin tocar el resto del sistema.
- **LSP (Sustitución de Liskov):** `WorkersAiChatModel`, `AnthropicChatModel` y `FakeChatModel` cumplen el mismo contrato `ChatModel`; `BrowserStorage` y `MemoryStorage` cumplen `KeyValueStorage`.
- **ISP (Segregación de interfaces):** contratos pequeños y específicos (`ContentRepository`, `ChatModel`, `RateLimiter`, `KeyValueStorage`).
- **DIP (Inversión de dependencias):** los servicios de dominio reciben sus dependencias por constructor o fábrica, facilitando pruebas unitarias deterministas.

## Seguridad por diseño

- **Cabeceras HTTP endurecidas** en `next.config.ts`: `Content-Security-Policy` (sin `unsafe-eval` en producción), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` y `poweredByHeader: false`.
- **Validación en todos los bordes** con Zod: tanto el contenido (`content/*.json`) como las peticiones API (`/api/chat`).
- **Secretos solo en servidor:** ninguna credencial usa el prefijo `NEXT_PUBLIC_` ni se guarda en el repositorio.
- **Protección contra XSS y abuso:** Markdown del chat sin HTML crudo, enlaces externos con `rel="noopener noreferrer"`, sin `<iframe>` de terceros, rate limit por IP y tope diario global.
