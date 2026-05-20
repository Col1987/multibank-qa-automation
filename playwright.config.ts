import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for MultiBank QA Automation
 *
 * Cross-browser strategy:
 *   - Chromium, Firefox, WebKit covering desktop browsers
 *   - Mobile Chrome project for mobile viewport regression (brief scenario 4.3)
 *
 * Why these specific settings:
 *   - baseURL is mb.io because mb.io is the testable public site
 *     (trade.mb.io is auth-gated, see README scope decision)
 *   - retries: 1 on CI to handle transient flakes without masking real failures
 *   - trace: on-first-retry so we have evidence when something fails intermittently
 *   - screenshot: only-on-failure - keeps the report lean
 *   - timeout: 30s navigation - the site loads fast in recon (~1s) so 30s is generous
 */

export default defineConfig({
  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 1 : 0,

  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],

  use: {
    baseURL: 'https://mb.io',

    trace: 'on-first-retry',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',

    actionTimeout: 15000,

    navigationTimeout: 30000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
      testMatch: /edge-cases\.spec\.ts/,
    },
  ],

  outputDir: 'test-results/',
});