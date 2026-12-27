/**
 * Pruebas end-to-end del Modo reclutador y la ruta SSR `/cv` (Flujo 5).
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Ruta /cv y Modo reclutador (Flujo 5)', () => {
  test('renderiza /cv y /cv?lang=en con PDF válido y 0 violaciones graves de axe', async ({
    page,
    request,
  }) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Perfil profesional')).toBeVisible();

    const pdfHref = await page.getByTestId('cv-page-download-pdf').getAttribute('href');
    expect(pdfHref).toBeTruthy();
    const pdfRes = await request.get(pdfHref!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()['content-type'] ?? '').toContain('application/pdf');

    const a11y = await new AxeBuilder({ page }).analyze();
    expect(
      a11y.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'),
    ).toEqual([]);

    await page.goto('/cv?lang=en');
    await expect(page.getByText('Professional summary')).toBeVisible();
  });

  test('el botón de Modo reclutador en Login abre RecruiterView y permite volver al escritorio', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByTestId('boot-screen').getByRole('button', { name: 'Saltar' }).click();
    await page.getByRole('button', { name: /Modo reclutador/i }).click();

    await expect(page.getByTestId('recruiter-view')).toBeVisible();
    await expect(page.getByTestId('recruiter-download-pdf')).toBeVisible();

    await page.getByTestId('recruiter-exit').click();
    await expect(page.getByTestId('recruiter-view')).toBeHidden();
  });

  test('una dirección inexistente responde 404 en español y ofrece volver al inicio', async ({
    page,
  }) => {
    const response = await page.goto('/no-existe');
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(/^Página no encontrada/);
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();

    await page.getByRole('link', { name: 'Ir al inicio' }).click();
    await expect(page).toHaveURL('/');
  });
});
