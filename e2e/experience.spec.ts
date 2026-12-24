/**
 * Pruebas end-to-end de la experiencia completa de JuanjoOS (Flujos 1, 3, 7, 10 y 11).
 *
 * Verifica en escritorio y móvil sobre el build de producción:
 * - Flujo 1: Arranque (`BootScreen`) → Saltar → Login sin contraseña → Entrar → Notificación.
 * - Flujo 3: Menú de inicio y buscador rápido (`"ascua"` abre Proyectos en ese proyecto).
 * - Flujo 7: Configuración persistente (tema claro, acento esmeralda y fondo minimal).
 * - Flujo 10: Primera visita (Bienvenida, acceso directo al CV en un clic y recorrido saltable).
 * - Flujo 11: Botón de Ayuda ("?") con `site-guide.json`, repetir recorrido y auditoría axe-core.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Experiencia completa de JuanjoOS', () => {
  test('flujo 1: arranque, login sin contraseña y entrada al escritorio con notificación', async ({
    page,
    isMobile,
  }) => {
    // Navegar sin `?skip=1` para probar el ciclo completo de bienvenida inicial.
    await page.goto('/');

    const bootScreen = page.getByTestId('boot-screen');
    await expect(bootScreen).toBeVisible();
    await bootScreen.getByRole('button', { name: 'Saltar' }).click();

    const loginScreen = page.getByTestId('login-screen');
    await expect(loginScreen).toBeVisible();
    await expect(loginScreen.locator('input[type="password"]')).toHaveCount(0);

    await loginScreen.getByRole('button', { name: 'Entrar' }).click();
    if (isMobile) {
      await expect(page.getByRole('main', { name: 'Inicio móvil de JuanjoOS' })).toBeVisible();
    } else {
      await expect(page.getByRole('main', { name: 'Escritorio de JuanjoOS' })).toBeVisible();
    }
    await expect(page.getByTestId('notification-toast').first()).toBeVisible();
  });

  test('flujo 3: menú de inicio busca un proyecto y lo abre directamente en su detalle', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'El menú de inicio y buscador rápido pertenecen al shell de escritorio.');
    await page.goto('');

    const taskbar = page.getByRole('region', { name: 'Barra de tareas de JuanjoOS' });
    await taskbar.getByRole('button', { name: 'Inicio' }).click();

    const startMenu = page.getByTestId('start-menu');
    await expect(startMenu).toBeVisible();

    const searchInput = startMenu.getByRole('searchbox', { name: 'Buscar en JuanjoOS' });
    await searchInput.fill('ascua');

    await startMenu.getByRole('button', { name: /Ascua \/ PITS/i }).click();

    const projectsDialog = page.getByRole('dialog', { name: 'Proyectos' });
    await expect(projectsDialog).toBeVisible();
    await expect(projectsDialog.getByRole('button', { name: 'Volver a proyectos' })).toBeVisible();
    await expect(
      projectsDialog.getByRole('heading', { level: 2, name: /Ascua \/ PITS/i }),
    ).toBeVisible();
  });

  test('flujo 7: tema, color de acento y fondo persisten tras recargar la página', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'En móvil el tema se verifica en e2e/mobile.spec.ts.');
    await page.goto('');

    await page.getByTestId('desktop-icon-settings').click();
    const settingsDialog = page.getByRole('dialog', { name: 'Configuración' });
    await expect(settingsDialog).toBeVisible();

    await settingsDialog.getByRole('button', { name: 'Claro' }).click();
    await settingsDialog.getByRole('button', { name: 'Esmeralda' }).click();
    await settingsDialog.getByRole('button', { name: 'Retícula limpia' }).click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-accent', 'emerald');
    await expect(page.locator('html')).toHaveAttribute('data-wallpaper', 'minimal');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-accent', 'emerald');
    await expect(page.locator('html')).toHaveAttribute('data-wallpaper', 'minimal');
  });

  test('flujo 10: primera visita muestra Bienvenida, permite saltar recorrido y no se repite', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'La tarjeta de Bienvenida del escritorio aplica a tablet y desktop.');
    await page.goto('');

    const welcomeCard = page.getByTestId('welcome-card');
    await expect(welcomeCard).toBeVisible();

    await welcomeCard.getByRole('button', { name: /Te muestro cómo funciona/i }).click();
    const tour = page.getByTestId('guided-tour');
    await expect(tour).toBeVisible();

    await tour.getByRole('button', { name: 'Saltar recorrido' }).first().click();
    await expect(tour).toBeHidden();

    await page.reload();
    await expect(page.getByTestId('welcome-card')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('flujo 10b: botón de hoja de vida en la Bienvenida abre el CV en un clic', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'La tarjeta de Bienvenida del escritorio aplica a tablet y desktop.');
    await page.goto('');

    const welcomeCard = page.getByTestId('welcome-card');
    await expect(welcomeCard).toBeVisible();

    await welcomeCard.getByRole('button', { name: 'Ver mi hoja de vida' }).click();
    await expect(page.getByRole('dialog', { name: 'Hoja de vida' })).toBeVisible();
  });

  test('flujo 11: botón de Ayuda abre las preguntas frecuentes, repite el recorrido y cumple axe', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'En móvil la app Ayuda se verifica en e2e/mobile.spec.ts.');
    await page.goto('');

    const taskbar = page.getByRole('region', { name: 'Barra de tareas de JuanjoOS' });
    await taskbar.getByRole('button', { name: 'Ayuda' }).click();

    const helpDialog = page.getByRole('dialog', { name: 'Ayuda' });
    await expect(helpDialog).toBeVisible();
    await expect(helpDialog.getByText(/¿Cómo uso este portafolio\?/i)).toBeVisible();

    await helpDialog.getByRole('button', { name: 'Repetir recorrido guiado' }).click();
    await expect(page.getByTestId('guided-tour')).toBeVisible();

    const accessibilityScan = await new AxeBuilder({ page }).analyze();
    const blocking = accessibilityScan.violations.filter(
      (violation) => violation.impact === 'critical' || violation.impact === 'serious',
    );
    expect(blocking).toEqual([]);
  });
});
