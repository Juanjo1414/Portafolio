/**
 * Pruebas smoke post-deploy sobre la URL pública desplegada.
 *
 * Comprueba en pocos segundos que la aplicación responde con estado HTTP 200,
 * entrega las cabeceras críticas de seguridad y renderiza el título y contenido
 * principal de JuanjoOS. En fases posteriores también verificará la descarga del PDF.
 */

import { expect, test } from '@playwright/test';

test.describe('Smoke post-deploy de JuanjoOS', () => {
  test('responde con estado 200, cabeceras de seguridad y portada visible', async ({ page }) => {
    const response = await page.goto('/?skip=1');

    expect(response).not.toBeNull();
    expect(response?.status()).toBe(200);

    const headers = response?.headers() ?? {};
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['content-security-policy']).toBeTruthy();

    await expect(page).toHaveTitle(/JuanjoOS/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
