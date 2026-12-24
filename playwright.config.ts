import { defineConfig } from '@playwright/test';

// One browser at a time against one local site, on a phone-sized page.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:8788',
    viewport: { width: 390, height: 844 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] },
    trace: 'retain-on-failure',
  },
  // A cold Worker applies the migrations before it opens its port.
  webServer: { command: 'node scripts/e2e-server.mjs', url: 'http://localhost:8788/api/health', reuseExistingServer: false, timeout: 120_000 },
});
