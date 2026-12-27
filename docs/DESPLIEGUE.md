# Despliegue en Cloudflare

Sitio publicado: <https://juanjo.somospits.com.co>

JuanjoOS corre en **Cloudflare Workers** mediante [OpenNext](https://opennext.js.org/cloudflare). La decisión está en el [ADR 0005](adr/0005-cloudflare-workers.md).

- Cada cambio en `main` se publica solo, con [`deploy.yml`](../.github/workflows/deploy.yml).
- `main` recibe cambios únicamente por pull request con el control **Todo en verde**.
- Si el sitio publicado no pasa la comprobación final, el workflow vuelve a la versión anterior.

## Configuración inicial (una sola vez)

Ya está hecha desde el 2026-12-27. Estos pasos sirven para cambiar una clave o mover el sitio de cuenta.

### 1. Token de Cloudflare

En la cuenta donde vivirá el sitio: **My Profile → API Tokens → Create Token → Edit Cloudflare Workers**. Limítalo a esa única cuenta y al dominio del sitio. Copia también el **Account ID** (Workers & Pages → Overview).

### 2. Secretos y variable en GitHub

En **Settings → Secrets and variables → Actions**, o desde la terminal (el valor se pide sin mostrarlo):

```powershell
gh secret set CLOUDFLARE_API_TOKEN --env production
gh secret set CLOUDFLARE_ACCOUNT_ID --env production
gh variable set SITE_URL --body "https://juanjo.somospits.com.co"
```

Mientras `SITE_URL` no exista, el despliegue se omite sin marcar error.

### 3. Secretos del sitio en Cloudflare

Después del primer despliegue:

```powershell
pnpm exec wrangler login
pnpm exec wrangler secret put RESEND_API_KEY      # opcional: formulario de contacto
pnpm exec wrangler secret put CONTACT_TO_EMAIL    # opcional: a dónde llegan los mensajes
pnpm exec wrangler secret put ANTHROPIC_API_KEY   # opcional: usar Claude en lugar de Workers AI
```

El formulario envía desde `onboarding@resend.dev`, que solo puede escribir al correo de la cuenta de Resend: `CONTACT_TO_EMAIL` debe ser ese mismo.

Antes de cada comando comprueba la cuenta con `pnpm exec wrangler whoami`.

| Si falta                              | Qué pasa                                                              |
| ------------------------------------- | --------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY`                   | El asistente usa Workers AI, incluido en la cuenta de Cloudflare.     |
| `RESEND_API_KEY` o `CONTACT_TO_EMAIL` | El formulario ofrece enviar el mensaje desde el correo del visitante. |

El asistente funciona sin claves con [Workers AI](adr/0006-workers-ai.md). El modelo y el tope diario no son secretos: están en [`wrangler.jsonc`](../wrangler.jsonc).

## Probar en local como en producción

```powershell
pnpm cf:build
pnpm cf:preview
```

La vista previa le pregunta a la IA real, así que necesita la sesión de `wrangler` y gasta el cupo diario de la cuenta.

En Windows, OpenNext funciona pero avisa que prefiere Linux. El CI compila en Linux.

## Volver atrás a mano

```powershell
pnpm exec wrangler deployments list
pnpm exec wrangler rollback
```

## Publicar desde este computador

Solo si GitHub Actions no está disponible: fusionar en `main` ya publica. Comprueba antes la cuenta con `pnpm exec wrangler whoami`; debe ser la que administra el dominio.

```powershell
$env:NEXT_PUBLIC_SITE_URL = "https://juanjo.somospits.com.co"
pnpm cf:build
pnpm cf:deploy
```

## Cambiar el dominio

La dirección está en `routes`, dentro de [`wrangler.jsonc`](../wrangler.jsonc). El dominio debe estar en la misma cuenta de Cloudflare. Al cambiarla, actualiza también la variable `SITE_URL`: de ella salen las direcciones canónicas, el mapa del sitio y la imagen para compartir.
