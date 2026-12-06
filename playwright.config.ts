import { defineConfig, devices } from '@playwright/test'

// Runs against the live stack (docker compose up in the backend repo). Local only, not in CI.
export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    ...devices['Pixel 7'],
    viewport: { width: 390, height: 844 },
    locale: 'pl-PL',
  },
  webServer: { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: true },
})
