# Recetas prácticas de desarrollo

Guía paso a paso para repetir las tareas más frecuentes en JuanjoOS sin romper la arquitectura ni las reglas de calidad.

## 1. Crear un nuevo archivo de código cumpliendo `docs:check` y ESLint

1. Ubica el archivo en la capa correcta (`src/core`, `src/infrastructure`, `src/stores`, `src/features`, `src/shared` o `scripts`).
2. Comienza el archivo con un comentario de cabecera JSDoc en español (`/** ... */`) explicando qué hace y quién lo usa.
3. Documenta toda función, componente, hook, tipo o interfaz exportados con TSDoc (`/** ... */`) incluyendo `@param` y `@returns` cuando corresponda.
4. Ejecuta `pnpm lint && pnpm typecheck && pnpm docs:check`.

## 2. Actualizar el contenido del CV

> Detalle completo en `docs/ACTUALIZAR_CV.md`.

1. Edita únicamente los archivos en `content/*.json`.
2. Valida con `pnpm content:validate`.
3. Revisa en local con `pnpm dev`.
4. Haz commit con el tipo `content: ...` en `dev/Juanjo`.

## 3. Agregar una nueva app al sistema operativo

1. Crea la carpeta `src/features/apps/<nombre-app>/` con su `README.md`, componente principal y `index.ts`.
2. Agrega **una sola entrada** en el registro `src/config/apps.ts` con carga perezosa (`import()`).
3. Añade los textos visibles al diccionarios `src/shared/i18n/es.ts` y `en.ts` y actualiza `content/site-guide.json`.
4. Agrega pruebas de componente usando `src/test/factories.ts`.

## 4. Agregar un comando de terminal o un logro

- **Comando de terminal:** agrégalo a `TERMINAL_COMMANDS` en `src/core/terminal/commands.ts` con su prueba unitaria.
- **Logro:** añade la definición en `src/core/achievements/definitions.ts` y cubre la condición en las pruebas del motor. Para dispararlo desde un componente usa `useUnlockAchievement()`.
