# Auditoría de JuanjoOS (2026-12-24)

Revisión de seguridad, funcionamiento, código React y diseño sobre la rama `dev/Juanjo`.

> S1 y F1 quedaron corregidos el 2026-12-24. El resto de hallazgos sigue abierto.

## Resultado de las verificaciones

| Verificación                                         | Resultado                                      |
| ---------------------------------------------------- | ---------------------------------------------- |
| lint, tipos, formato, `docs:check`, contenido, build | Pasan                                          |
| Vitest                                               | 157 pruebas pasan; 91,9 % líneas, 81,2 % ramas |
| Playwright                                           | 21 pasan, 11 omitidas                          |
| `pnpm audit`                                         | Sin vulnerabilidades conocidas                 |

Que todo pase no cubre los problemas de abajo: ninguna prueba los busca.

## Puntuación técnica: 13/20 (aceptable, con trabajo pendiente)

| Dimensión                       | Nota | Motivo principal                               |
| ------------------------------- | ---- | ---------------------------------------------- |
| Accesibilidad                   | 3/4  | Buena base de teclado, roles y foco            |
| Rendimiento                     | 3/4  | Trabajo innecesario al arrastrar ventanas      |
| Responsive                      | 3/4  | Móvil correcto; ventanas pequeñas cortan texto |
| Temas                           | 2/4  | 74 usos de colores fuera de los tokens         |
| Integridad de la implementación | 2/4  | Borradores visibles y aspecto genérico         |

## P0: corregir antes de publicar

### C1. El sitio muestra notas internas y datos falsos

- Los textos `TODO(juan): …` se ven en la Hoja de vida (`/cv`), y salen del contenido de `content/*.json`.
- El correo es `contacto-pendiente@example.com` y el LinkedIn termina en `-pendiente`.
- El asistente recibe esos mismos textos, porque `knowledge-base.ts` no los filtra.
- Las fechas `2025-01` (Makers Fellowship) y `2023-01` (BecaTech+ y EIA) están junto a notas que piden confirmarlas. **Confirma si son reales.**
- Arreglo: completar los datos y hacer que la validación falle en producción si queda algún `TODO`.

### S1. El despliegue puede ejecutar código de un fork con tus secretos

`.github/workflows/deploy.yml` se dispara con `workflow_run` y solo comprueba que CI pasó y el **nombre** de la rama. CI también corre en `pull_request` hacia `main`. Un PR desde un fork cuya rama se llame `main` cumple la condición de producción: el workflow descarga su código y lo compila con `VERCEL_TOKEN`.

GitHub pide aprobar los workflows de colaboradores nuevos, lo que frena parte del riesgo, pero no lo elimina. Hoy no hay remoto configurado, así que todavía no es explotable.

Arreglo, en las dos condiciones `if`:

```yaml
github.event.workflow_run.event == 'push' &&
github.event.workflow_run.head_repository.full_name == github.repository &&
```

## P1: corregir antes de compartir el enlace

| Id  | Problema                                                                                                                                                                                         | Dónde                                                  | Arreglo                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| F1  | El chat se rompe en una conversación normal: el cliente reenvía las respuestas anteriores, el servidor rechaza mensajes de más de 800 caracteres y una respuesta de 400 tokens puede superarlos. | `assistant/index.tsx:94`, `core/chat/validation.ts:19` | Límite distinto para el rol `assistant`, o recortar el historial en el cliente. Añadir prueba. |
| S2  | Sin Upstash, el límite de uso vive en la memoria de cada instancia serverless, así que el gasto de la API no queda acotado.                                                                      | `infrastructure/chat/factory.ts`                       | Exigir Upstash cuando haya clave real y poner tope de gasto en la consola de Anthropic.        |
| S3  | Si Upstash responde con error se permite todo; si la conexión falla, la excepción sube sin control. El comentario dice que `max_tokens` acota el riesgo, pero solo acota cada respuesta.         | `upstash-rate-limiter.ts:51-67`                        | `try/catch` y respaldo en memoria.                                                             |

## P2: siguiente pasada

- **F2.** `/api/contact` no captura un fallo de red del `fetch` a Resend (`route.ts:74`).
- **F3.** El `try/catch` de `chat-service.ts:120` nunca atrapa nada: el generador falla al recorrerlo. El error `MODEL_ERROR` no llega a producirse, la API responde `200` con una disculpa y no queda registro del fallo.
- **F4.** La llamada a Anthropic no tiene tiempo límite ni se cancela si la persona cierra la ventana.
- **R1.** El efecto de `OsRoot.tsx:145` corre en cada cambio de `windows`, incluido cada fotograma de arrastre. Registrar el logro dentro de la acción de abrir app.
- **R2.** Los logros viajan por un `CustomEvent` global en `window`. Llamar al store directamente.
- **D1.** La fecha se ve como «Miércoles, 23 De Diciembre» por la clase `capitalize` (`LoginScreen.tsx:96`, `MobileShell.tsx:204`).
- **D2.** `/cv` sale en oscuro aunque se haya elegido el tema claro.
- **D3.** La ventana «Sobre mí» abre cortando las tarjetas de áreas.
- **D4.** El menú Inicio corta el texto del buscador («(Ctrl»).

## P3

- En móvil, si se cierra una app con la X queda una entrada de historial y el primer «atrás» no hace nada (`MobileShell.tsx:104-136`).
- El canvas del fondo no ajusta `devicePixelRatio`, así que se ve borroso en pantallas densas.
- La CSP permite `script-src 'unsafe-inline'`.

El detector de impeccable marcó cinco avisos. Cuatro son falsos positivos (tirador de redimensión y colores de selección). El válido es la retícula decorativa de fondo (`globals.css:162`).

## Lo que está bien

- Contenido separado del código y validado con Zod.
- Dominio puro en `src/core` con pruebas.
- El Markdown del chat se renderiza sin HTML crudo y la clave queda en el servidor.
- Cabeceras de seguridad desde la primera versión.
- Los efectos con suscripciones y temporizadores limpian correctamente.

## Diseño: actual frente al video de referencia

| Aspecto    | Video                                            | Hoy                                                           |
| ---------- | ------------------------------------------------ | ------------------------------------------------------------- |
| Fondo      | Nebulosa con profundidad, es lo que da identidad | Azul casi negro con retícula y puntos                         |
| Bloqueo    | Reloj grande, avatar y nada más                  | Tarjeta de formulario                                         |
| Escritorio | Íconos de app a color, movibles, mucho aire      | Ocho tarjetas apiladas que parecen un menú lateral            |
| Barra      | Dock centrado de íconos                          | Barra de sitio web con botones                                |
| Entrada    | El escritorio limpio                             | Tarjeta de bienvenida que tapa todo y repite la barra lateral |
| Ventanas   | Compactas y densas, con portada y miniaturas     | Grandes, con caja dentro de caja                              |
| Proyectos  | Cuadrícula de capturas reales                    | 25 filtros antes del primer proyecto y portadas con texto     |
| Móvil      | Pantalla de teléfono: bloqueo, íconos y dock     | Lista de tarjetas con las mismas apps repetidas abajo         |

El problema de fondo: **se ve como un panel de administración, no como un sistema operativo.**

El video es el portafolio de otra persona. Sirve como referencia de lenguaje visual; el fondo, los íconos y el nombre deben ser propios.

## Plan de rediseño propuesto

1. Fondo propio con profundidad y colores ligados al acento.
2. Bloqueo y arranque: reloj, avatar y un solo botón, más «Ver hoja de vida».
3. Escritorio: íconos en mosaico de color, arrastrables, y dock centrado.
4. Bienvenida convertida en una notificación pequeña.
5. Ventanas compactas; «Sobre mí» con portada; «Proyectos» con capturas y filtros plegados.
6. Móvil como teléfono, con cuadrícula de íconos y dock.

Los puntos 3 y 4 chocan con la regla de que el sitio se entienda solo (`AGENTS.md`, sección 7): se mantienen los nombres visibles, un solo clic para abrir y «Ver hoja de vida» siempre a la vista. Arrastrar íconos es una mejora opcional, no algo necesario para usar el sitio.

Para el punto 5 hacen falta una foto tuya y capturas reales de los proyectos.
