/**
 * Pruebas end-to-end de navegación por teclado, Terminal, Logros y cambio de idioma (Flujo 9).
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Teclado, extras y accesibilidad (Flujo 9)', () => {
  test('opera el buscador Ctrl+K, abre Terminal, cambia idioma ES/EN y verifica Logros con axe', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Los atajos de teclado de ventana aplican a escritorio.');

    await page.goto('');
    // El escritorio solo se dibuja cuando la página ya atiende el teclado; pulsar antes pierde el atajo.
    await expect(page.getByTestId('desktop-icon-terminal')).toBeVisible();

    // Atajo Ctrl+K abre menú de inicio y Escape lo cierra
    await page.keyboard.press('Control+k');
    await expect(page.getByTestId('start-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('start-menu')).toBeHidden();

    // Abrir Terminal, ejecutar comando y verificar salida
    await page.getByTestId('desktop-icon-terminal').click();
    const terminalDialog = page.getByRole('dialog', { name: 'Terminal' });
    await expect(terminalDialog).toBeVisible();

    const termInput = terminalDialog.getByRole('textbox', { name: 'Comando de terminal' });
    await termInput.fill('ls projects');
    await termInput.press('Enter');
    await expect(terminalDialog.getByTestId('terminal-output')).toContainText('ascua');

    // Minimizar y cerrar con atajos de teclado Alt+M / Alt+W (foco fuera del campo de texto)
    await terminalDialog.focus();
    await page.keyboard.press('Alt+m');
    await expect(terminalDialog).toBeHidden();
    await page.getByTestId('taskbar-window-terminal').click();
    await expect(terminalDialog).toBeVisible();
    await terminalDialog.focus();
    await page.keyboard.press('Alt+w');
    await expect(terminalDialog).toBeHidden();

    // Abrir Logros y confirmar que "Modo terminal" quedó desbloqueado
    await page.getByTestId('desktop-icon-achievements').click();
    const achievementsDialog = page.getByRole('dialog', { name: 'Logros' });
    await expect(achievementsDialog).toBeVisible();
    await expect(achievementsDialog.getByTestId('achievement-hacker')).toContainText(
      'Desbloqueado',
    );

    // Cambiar idioma a inglés desde la barra de tareas y volver a español
    await page.getByTestId('taskbar-lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.getByTestId('taskbar-lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    const a11y = await new AxeBuilder({ page }).analyze();
    expect(
      a11y.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'),
    ).toEqual([]);
  });
});
