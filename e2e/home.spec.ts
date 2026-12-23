/**
 * Prueba end-to-end inicial de carga y accesibilidad de la ruta principal.
 *
 * Verifica en escritorio y en móvil que JuanjoOS responde correctamente sobre
 * el build de producción y no presenta violaciones graves ni críticas de
 * accesibilidad según axe-core.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Carga inicial de JuanjoOS', () => {
  test('muestra la portada sin errores y cumple accesibilidad básica', async ({ page }) => {
    await page.goto('');

    await expect(page).toHaveTitle(/JuanjoOS/);
    await expect(
      page.getByRole('heading', { level: 1, name: /Juan José Jaramillo Mora/i }),
    ).toBeVisible();

    const accessibilityScan = await new AxeBuilder({ page }).analyze();
    const blockingViolations = accessibilityScan.violations.filter(
      (violation) => violation.impact === 'critical' || violation.impact === 'serious',
    );
    expect(blockingViolations).toEqual([]);
  });
});
