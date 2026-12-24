/**
 * Configuración de Playwright exclusiva para pruebas smoke post-deploy.
 *
 * No levanta servidor local: apunta directamente a `SMOKE_BASE_URL` (la URL
 * recién desplegada en producción por `.github/workflows/deploy.yml`).
 */

import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:3000';

export default defineConfig({
  testDir: './e2e/smoke',
  fullyParallel: false,
  retries: 1,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'smoke',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
