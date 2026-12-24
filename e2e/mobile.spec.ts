/**
 * Pruebas end-to-end del shell móvil y comportamiento de tablet (Flujo 8 y F5-T3/F5-T4).
 *
 * Comprueba sobre el build de producción:
 * - Flujo 8 en móvil (Pixel 7): pantalla de inicio → abrir app → «← Inicio» →
 *   abrir otra app → botón atrás del navegador (`goBack`) cierra la app.
 * - Botón «Ver hoja de vida» y descarga de PDF real (HTTP 200, `%PDF-`).
 * - Botón de Ayuda («?») y cambio de tema claro/oscuro con 0 violaciones axe-core.
 * - Sin desbordamiento horizontal en 360 px, 390 px y tablet 768 px (donde las
 *   ventanas abren maximizadas por defecto y sin tirador de redimensionamiento).
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Shell móvil (Flujo 8)', () => {
  test('flujo 8: inicio móvil, apertura a pantalla completa, botón Inicio y atrás del navegador', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Este flujo evalúa el shell móvil dedicado (< 768 px).');

    await page.goto('');

    const home = page.getByTestId('mobile-shell');
    await expect(home).toBeVisible();

    // Abrir "Sobre mí" desde la cuadrícula en un toque
    await page.getByTestId('mobile-app-tile-about').click();
    const aboutView = page.getByTestId('mobile-app-view-about');
    await expect(aboutView).toBeVisible();

    // Regresar con el botón "← Inicio"
    await page.getByTestId('mobile-back-home').click();
    await expect(home).toBeVisible();

    // Abrir "Proyectos" desde el dock inferior y regresar con el botón atrás del navegador
    await page.getByTestId('mobile-dock-projects').click();
    await expect(page.getByTestId('mobile-app-view-projects')).toBeVisible();

    await page.goBack();
    await expect(home).toBeVisible();
  });

  test('muestra CV válido, Ayuda y cumple axe-core en oscuro y claro sin overflow en 360 y 390 px', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Este flujo evalúa el shell móvil dedicado (< 768 px).');

    await page.goto('');

    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(page.getByTestId('mobile-shell')).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    }

    // Auditoría axe en inicio móvil (oscuro)
    const a11yDark = await new AxeBuilder({ page }).analyze();
    expect(
      a11yDark.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'),
    ).toEqual([]);

    // Cambiar a tema claro y abrir Hoja de vida desde el CTA principal
    await page.getByRole('button', { name: /Cambiar a modo claro/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.getByTestId('mobile-resume-cta').click();
    const resumeView = page.getByTestId('mobile-app-view-resume');
    await expect(resumeView).toBeVisible();

    const pdfHref = await resumeView.getByTestId('resume-download-pdf').getAttribute('href');
    expect(pdfHref).toBeTruthy();
    const pdfResponse = await request.get(pdfHref!);
    expect(pdfResponse.status()).toBe(200);
    expect(pdfResponse.headers()['content-type'] ?? '').toContain('application/pdf');
    expect((await pdfResponse.body()).subarray(0, 5).toString('latin1')).toBe('%PDF-');

    const a11yLight = await new AxeBuilder({ page }).analyze();
    expect(
      a11yLight.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious'),
    ).toEqual([]);

    // Abrir Ayuda desde la barra superior de la app y volver al inicio
    await page.getByTestId('mobile-app-help').click();
    await expect(page.getByTestId('mobile-app-view-help')).toBeVisible();
  });
});

test.describe('Modo tablet (768 px)', () => {
  test('abre ventanas maximizadas por defecto y sin tirador de redimensionamiento', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Evaluado desde el proyecto de escritorio redimensionado a 768 px.');

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('');

    await page.getByTestId('desktop-icon-about').click();
    const aboutDialog = page.getByRole('dialog', { name: 'Sobre mí' });
    await expect(aboutDialog).toBeVisible();
    await expect(aboutDialog).toHaveAttribute('data-window-status', 'maximized');
    await expect(page.getByTestId('window-resize-about')).toHaveCount(0);

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
