# App: `assistant` (Asistente IA)

Aplicación conversacional de JuanjoOS conectada al Route Handler `/api/chat` con respuestas en streaming.

## Qué contiene

- `index.tsx`: saludo inicial, 4 preguntas sugeridas en chips, streaming en vivo, aviso de IA, validación de longitud, errores con salida (reintento, Hoja de vida y Contacto) y ejecución segura de acciones `[[OPEN_APP:...]]` validadas contra `APPS_REGISTRY`.
- `SafeMarkdown.tsx`: renderizador ligero de negritas, código en línea y listas sin HTML crudo (`dangerouslySetInnerHTML`) para evitar XSS.
- `assistant.test.tsx`: pruebas de componente sobre chips sugeridos, streaming simulado, errores de validación y acciones de apertura de ventana.

## Seguridad

- La clave `ANTHROPIC_API_KEY` vive únicamente en el servidor (`src/infrastructure/chat/`).
- En pruebas y CI se usa `CHAT_PROVIDER=fake` para no consumir créditos reales.
