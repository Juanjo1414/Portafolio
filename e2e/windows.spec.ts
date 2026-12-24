/**
 * Pruebas end-to-end del núcleo de ventanas de JuanjoOS (Flujo 2 de la sección 10).
 *
 * Verifica en un navegador real sobre el build de producción:
 * - Abrir aplicaciones con un solo clic y ver su nombre en la barra de tareas.
 * - Minimizar, restaurar, maximizar, enfocar y cerrar ventanas.
 * - Arrastrar una ventana hacia los bordes sin que nunca salga de la pantalla.
 * - Alternar tema claro/oscuro, persistir tras recargar y cumplir axe-core sin violaciones graves.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Gestor de ventanas en escritorio', () => {
  test('permite abrir, minimizar, restaurar, maximizar, arrastrar dentro de pantalla y cerrar ventanas', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'En móvil se usa MobileShell (cubierto en e2e/mobile.spec.ts).');
    await page.goto('');

    // Abrir "Sobre mí" con un solo clic
    await page.getByTestId('desktop-icon-about').click();
    const aboutDialog = page.getByRole('dialog', { name: 'Sobre mí' });
    await expect(aboutDialog).toBeVisible();

    // La barra de tareas muestra el nombre de la ventana abierta
    const aboutTaskbarBtn = page.getByTestId('taskbar-window-about');
    await expect(aboutTaskbarBtn).toBeVisible();
    await expect(aboutTaskbarBtn).toContainText('Sobre mí');

    // Minimizar y restaurar desde la barra de tareas
    await page.getByRole('button', { name: 'Minimizar Sobre mí' }).click();
    await expect(aboutDialog).toBeHidden();

    await aboutTaskbarBtn.click();
    await expect(aboutDialog).toBeVisible();

    // Maximizar y volver a tamaño normal
    await page.getByRole('button', { name: 'Agrandar Sobre mí' }).click();
    await expect(aboutDialog).toHaveAttribute('data-window-status', 'maximized');

    await page.getByRole('button', { name: 'Tamaño normal Sobre mí' }).click();
    await expect(aboutDialog).toHaveAttribute('data-window-status', 'normal');

    // Arrastrar hacia afuera del borde superior/izquierdo en escritorio y verificar acotamiento
    if (!isMobile) {
      const titlebar = page.getByTestId('window-titlebar-about');
      const box = await titlebar.boundingBox();
      expect(box).not.toBeNull();

      await page.mouse.move(box!.x + 60, box!.y + 16);
      await page.mouse.down();
      await page.mouse.move(box!.x + 180, -300, { steps: 6 });
      await page.mouse.up();

      const afterDrag = await aboutDialog.boundingBox();
      expect(afterDrag).not.toBeNull();
      expect(afterDrag!.y).toBeGreaterThanOrEqual(0);
    }

    // Cambiar tema a claro, verificar accesibilidad axe-core y comprobar persistencia tras recargar
    await page.getByRole('button', { name: /Cambiar a modo claro/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    const a11yLight = await new AxeBuilder({ page }).analyze();
    const blockingLight = a11yLight.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(blockingLight).toEqual([]);

    // Cerrar la ventana y comprobar que vuelve a mostrarse el estado de escritorio vacío
    await page.getByRole('button', { name: 'Cerrar Sobre mí' }).click();
    await expect(aboutDialog).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Recargar y confirmar que la preferencia de tema claro persistió en BrowserStorage
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});
