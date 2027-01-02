# CLAUDE.md

Las reglas del proyecto están en `AGENTS.md` y son las mismas para todos los agentes. Se importan aquí para no duplicarlas:

@AGENTS.md

---

## Específico de Claude Code

Juan tiene **pocas sesiones semanales** de Claude Code y continúa el trabajo en Antigravity. Cada sesión debe rendir al máximo y dejar todo listo para que otro agente siga sin perder contexto.

### Al iniciar
1. Sigue el protocolo de sesión de `AGENTS.md` (sección 2): rama, `docs/PROGRESS.md` y la siguiente tarea.
2. Resume brevemente qué tarea vas a hacer y cómo, y continúa. Espera confirmación únicamente en los casos que define `AGENTS.md` (la introducción y la sección 14). Para cambios de arquitectura, usa **plan mode** primero.

### Durante
- Prioriza las tareas de **mayor valor estructural** (núcleo, contratos, CI, pruebas). Las tareas repetitivas de UI son buenas candidatas para Antigravity. Si ves que una tarea es más mecánica que de diseño, sugiérelo a Juan.
- Lee solo los archivos que necesitas. No recorras el repo entero.
- Ejecuta las pruebas del área que tocas con frecuencia (`pnpm test -- <ruta>`) y la suite completa al final, salvo en cambios solo visuales o de textos (sección 5 de `AGENTS.md`).
- Si encuentras algo fuera de alcance que debe arreglarse, no lo arregles: anótalo en `PROGRESS.md` en "Pendientes detectados".

### Antes de que se acabe la sesión
Si el contexto se está llenando o la sesión puede cortarse, **prioriza dejar el estado guardado** antes de seguir programando:
1. Commit de lo que ya está en verde.
2. `docs/PROGRESS.md` actualizado con el **siguiente paso exacto** (archivo, función y qué falta), para que Antigravity pueda continuar sin preguntar.

### Permisos sugeridos (`.claude/settings.json`)
Permitir sin preguntar: `pnpm lint`, `pnpm typecheck`, `pnpm test*`, `pnpm build`, `pnpm content:*`, `git status`, `git diff`, `git log`, `git add`, `git commit`.
Siempre preguntar: `git push`, `pnpm add`/`pnpm remove`, cualquier cosa sobre `main`, cambios en `.github/workflows/` y `pnpm evals` (tiene costo).
