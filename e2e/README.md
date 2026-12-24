# `e2e/` — Pruebas End-to-End (Playwright)

Contiene los flujos completos ejecutados en navegadores reales sobre el build de producción (`pnpm start`), tanto en escritorio (`desktop`, 1440×900) como en móvil (`mobile`, Pixel 7), además de auditorías automáticas de accesibilidad con `@axe-core/playwright`.

- `home.spec.ts` — Verifica la carga base y accesibilidad sin violaciones graves.
- `smoke/` — Pruebas ligeras post-deploy contra la URL pública en producción.

## Cómo ejecutarlas

```bash
pnpm build
pnpm test:e2e
```
