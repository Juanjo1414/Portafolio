# App: `assistant` (Asistente IA)

Aplicación conversacional de JuanjoOS conectada al Route Handler `/api/chat` con respuestas en streaming.

## Qué contiene

- `index.tsx`: saludo inicial, 4 preguntas sugeridas en chips, streaming en vivo, aviso de IA, validación de longitud, errores con salida (reintento, Hoja de vida y Contacto) y acciones `[[OPEN_APP:...]]` validadas.
- `AssistantActions.tsx`: convierte esas acciones en botones («Abrir Ascua»). Ninguna ventana se abre sin que la persona pulse.
- `SafeMarkdown.tsx`: renderizador ligero de negritas, código en línea y listas sin HTML crudo (`dangerouslySetInnerHTML`) para evitar XSS.
- `assistant.test.tsx`: pruebas de componente sobre chips sugeridos, streaming simulado, errores de validación y botones para abrir secciones.

## Seguridad

- El modelo se llama únicamente desde el servidor (`src/infrastructure/chat/`). Workers AI no usa clave; `ANTHROPIC_API_KEY`, si existe, nunca llega al navegador.
- En pruebas y CI se usa `CHAT_PROVIDER=fake` para no consumir créditos reales.
