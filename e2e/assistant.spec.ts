/**
 * Pruebas end-to-end del Asistente IA (Flujo 6 + acciones `open_app`).
 *
 * Se ejecuta siempre con `CHAT_PROVIDER=fake` desde Playwright para validar el
 * flujo real de streaming, validación y acciones sin consumir créditos.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Asistente IA (Flujo 6)', () => {
  test('responde a una pregunta sugerida, rechaza mensajes largos y ofrece abrir Ascua con un botón', async ({
    page,
    isMobile,
  }) => {
    await page.goto('');

    if (isMobile) {
      await page.getByTestId('mobile-app-tile-assistant').click();
      await expect(page.getByTestId('mobile-app-view-assistant')).toBeVisible();
    } else {
      await page.getByTestId('desktop-icon-assistant').click();
      await expect(page.getByRole('dialog', { name: 'Asistente IA' })).toBeVisible();
    }

    // 1. Enviar pregunta sugerida con chip y recibir respuesta en streaming
    await page.getByRole('button', { name: '¿Qué proyectos ha hecho?' }).click();
    await expect(page.getByTestId('assistant-message-assistant').first()).toContainText(
      /Proyectos|Ascua/i,
    );

    // 2. Mensaje demasiado largo (> 800 chars) muestra alerta de error
    const input = page.getByRole('textbox', { name: 'Escribe tu pregunta' });
    await input.fill('a'.repeat(810));
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(page.getByTestId('assistant-error')).toBeVisible();

    // Auditoría axe con conversación abierta
    const a11y = await new AxeBuilder({ page }).analyze();
    expect(
      a11y.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'),
    ).toEqual([]);

    // 3. Acción segura `open_app`: pedir ver Ascua ofrece un botón y no tapa la respuesta
    await input.fill('Muéstrame Ascua');
    await page.getByRole('button', { name: 'Enviar' }).click();

    const openAscua = page.getByRole('button', { name: 'Abrir Ascua' });
    await expect(openAscua).toBeInViewport();
    await openAscua.click();

    if (isMobile) {
      await expect(page.getByTestId('mobile-app-view-projects')).toBeVisible();
    } else {
      const projectsDialog = page.getByRole('dialog', { name: 'Proyectos' });
      await expect(projectsDialog).toBeVisible();
      await expect(
        projectsDialog.getByRole('button', { name: 'Volver a proyectos' }),
      ).toBeVisible();
    }
  });

  test('una dirección larga no se sale del mensaje', async ({ page, isMobile }) => {
    await page.route('**/api/chat', (route) =>
      route.fulfill({
        contentType: 'text/plain; charset=utf-8',
        body: `- **LinkedIn:** https://www.linkedin.com/in/${'nombre'.repeat(20)}`,
      }),
    );
    await page.goto('');
    await page
      .getByTestId(isMobile ? 'mobile-app-tile-assistant' : 'desktop-icon-assistant')
      .click();
    await page.getByRole('button', { name: '¿Cómo lo contacto?' }).click();

    const answer = page.getByTestId('assistant-message-assistant');
    await expect(answer).toContainText('linkedin.com');
    expect(await answer.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  });
});
