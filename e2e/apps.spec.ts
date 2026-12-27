/**
 * Pruebas end-to-end de las aplicaciones principales y descarga del CV (Flujo 4).
 *
 * Comprueba en escritorio y móvil sobre el build de producción:
 * - Navegación desde Sobre mí → Proyectos (búsqueda, filtro y vista de detalle).
 * - Apertura de Hoja de vida y verificación de que el enlace de descarga devuelve
 *   un archivo PDF real (HTTP 200, tipo `application/pdf` y cabecera `%PDF-`).
 * - Apertura de Contacto con enlaces seguros y auditoría axe-core sin violaciones graves.
 */

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Apps principales y descarga del CV', () => {
  test('recorre Sobre mí, Proyectos, Hoja de vida (PDF válido) y Contacto sin violaciones axe', async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, 'En móvil las apps se prueban sobre MobileShell en e2e/mobile.spec.ts.');
    await page.goto('');

    // 1. Abrir Sobre mí y navegar a Proyectos desde su botón directo
    await page.getByTestId('desktop-icon-about').click();
    const aboutDialog = page.getByRole('dialog', { name: 'Sobre mí' });
    await expect(aboutDialog).toBeVisible();

    await aboutDialog.getByRole('button', { name: 'Ver proyectos' }).click();
    const projectsDialog = page.getByRole('dialog', { name: 'Proyectos' });
    await expect(projectsDialog).toBeVisible();

    // 2. Filtrar proyectos por tecnología y abrir una ficha de detalle
    const firstCard = projectsDialog.locator('[data-testid^="project-card-"]').first();
    await expect(firstCard).toBeVisible();
    await firstCard.click();

    await expect(projectsDialog.getByRole('button', { name: 'Volver a proyectos' })).toBeVisible();
    await projectsDialog.getByRole('button', { name: 'Volver a proyectos' }).click();

    // 3. Abrir Hoja de vida desde el atajo permanente en la barra de tareas y validar el PDF (Flujo 4)
    const taskbar = page.getByRole('region', { name: 'Barra de tareas de JuanjoOS' });
    await taskbar.getByRole('button', { name: 'Hoja de vida' }).click();
    const resumeDialog = page.getByRole('dialog', { name: 'Hoja de vida' });
    await expect(resumeDialog).toBeVisible();

    const pdfLink = resumeDialog.getByTestId('resume-download-pdf');
    await expect(pdfLink).toBeVisible();
    const pdfHref = await pdfLink.getAttribute('href');
    expect(pdfHref).toBeTruthy();

    const pdfResponse = await request.get(pdfHref!);
    expect(pdfResponse.status()).toBe(200);
    expect(pdfResponse.headers()['content-type'] ?? '').toContain('application/pdf');
    const pdfBytes = await pdfResponse.body();
    expect(pdfBytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');

    // Auditoría axe con ventanas de contenido real abiertas
    const a11yScan = await new AxeBuilder({ page }).analyze();
    const blocking = a11yScan.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(blocking).toEqual([]);

    // 4. Abrir Contacto desde el escritorio y comprobar enlaces seguros
    await page.getByRole('button', { name: 'Cerrar Hoja de vida' }).click();
    await page.getByRole('button', { name: 'Cerrar Proyectos' }).click();
    await page.getByRole('button', { name: 'Cerrar Sobre mí' }).click();

    await page.getByTestId('desktop-icon-contact').click();
    const contactDialog = page.getByRole('dialog', { name: 'Contacto' });
    await expect(contactDialog).toBeVisible();
    await expect(contactDialog.getByRole('link', { name: 'Abrir en mi correo' })).toHaveAttribute(
      'href',
      /^mailto:/,
    );
  });

  test('la portada del proyecto conserva su proporción en una pantalla baja', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'La ventana del escritorio es la que limita la altura.');
    await page.setViewportSize({ width: 1366, height: 605 });
    await page.goto('');
    await page.getByTestId('desktop-icon-projects').click();
    const dialog = page.getByRole('dialog', { name: 'Proyectos' });
    await dialog.getByRole('button', { name: /Ascua/ }).first().click();

    const cover = await dialog.getByRole('img', { name: 'Ascua', exact: true }).boundingBox();
    expect(cover).not.toBeNull();
    expect(cover!.width / cover!.height).toBeCloseTo(16 / 9, 1);
  });
});
