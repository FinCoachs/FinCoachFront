import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;
const isCI = !!process.env.CI;

/** Tests de bout en bout sur la version web, contre le faux backend de e2e/mockApi.ts. */
export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/resultats',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: BASE_URL,
    locale: 'fr-FR',
    timezoneId: 'Africa/Porto-Novo',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        // En local, le Chrome déjà installé évite de télécharger un navigateur
        channel: isCI ? undefined : 'chrome',
      },
    },
  ],
  webServer: {
    // --clear : l'adresse de l'API est figée dans le cache de Metro
    command: `npx expo export --platform web --output-dir dist --clear && npx expo serve --port ${PORT}`,
    env: {
      EXPO_PUBLIC_API_URL: `${BASE_URL}/api`,
      EXPO_PUBLIC_SENTRY_DSN: `http://cledetest@localhost:${PORT}/1`, // reçu par le faux backend
    },
    url: BASE_URL,
    timeout: 300_000,
    reuseExistingServer: false,
  },
});
