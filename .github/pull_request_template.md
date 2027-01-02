## Resumen

Describe brevemente qué cambia este Pull Request y por qué.

## Tipo de cambio

- [ ] `feat` — Nueva funcionalidad
- [ ] `fix` — Corrección de error
- [ ] `content` — Actualización del CV o contenido en `content/`
- [ ] `refactor` — Refactorización sin cambio de comportamiento
- [ ] `docs` — Documentación o ADRs
- [ ] `test` — Pruebas nuevas o mejoradas
- [ ] `ci` / `chore` — Infraestructura, dependencias o mantenimiento

## Capturas (si afecta la interfaz)

| Escritorio (1440 px)  | Móvil (390 px)        |
| --------------------- | --------------------- |
| _(pega captura aquí)_ | _(pega captura aquí)_ |

## Lista de verificación

- [ ] Pruebas unitarias / de componente / E2E agregadas o actualizadas y en verde.
- [ ] `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm content:validate` y `pnpm docs:check` pasan sin errores. En cambios solo visuales o de textos: `pnpm typecheck` y `pnpm build` en local; `pnpm test` lo corre el hook de push y el resto, el CI (`AGENTS.md`, sección 5).
- [ ] ¿Actualizaste los comentarios de cabecera, TSDoc y README afectados?
- [ ] `docs/PROGRESS.md` actualizado con el avance y el siguiente paso.
- [ ] Si toca UI: probado en escritorio (1440 px), móvil (390 px), tema claro/oscuro y solo con teclado.
- [ ] Sin `console.log`, sin secretos expuestos y sin romper la arquitectura por capas (`AGENTS.md`, sección 4).
