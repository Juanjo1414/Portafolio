/**
 * Configuración de Playwright para pruebas end-to-end en escritorio y móvil.
 *
 * Levanta el servidor compilado (`pnpm start`) con el proveedor de chat falso
 * para que las pruebas locales y de CI nunca consuman créditos reales de API.
 * Incluye proyectos `desktop` (1440×900) y `mobile` (Pixel 7).
 */

import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  testIgnore: ['**/smoke/**'],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `${HOST}/?skip=1`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
      },
    },
  ],
  webServer: {
    command: 'pnpm start',
    url: HOST,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      CHAT_PROVIDER: 'fake',
      NEXT_TELEMETRY_DISABLED: '1',
      PORT: String(PORT),
    },
  },
});
