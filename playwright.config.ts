import { defineConfig } from '@playwright/test';

/**
 * Playwright configuration for the agentia-tools frontend.
 *
 * The suite is split in two groups:
 *   - @unit  tests that run fully offline (they evaluate the production source
 *            against local fakes). No server required.
 *   - @live  tests that talk to a real instance of the app. They need a server
 *            already running; the suite never starts one.
 *
 * BASE_URL selects which instance the @live tests hit.
 *   BASE_URL=http://localhost:3100 npx playwright test
 *
 * Useful invocations:
 *   npx playwright test --grep @unit      # offline only
 *   npx playwright test --grep @live      # against BASE_URL
 *   npx playwright test --list            # list the tests without running them
 */
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3100';

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.(test|spec)\.ts$/,
  // The app has a per-IP rate limit (30 req/min) on /api/recommend, and the
  // whole suite issues more than 30 requests. Running with one worker is not
  // enough on its own: the requests still land inside the same minute and
  // the API answers 429. The @live tests therefore wait out the rate limit
  // window instead of failing (see tests/helpers/rate-limit.ts).
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  use: {
    baseURL: BASE_URL,
    actionTimeout: 20_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
});
