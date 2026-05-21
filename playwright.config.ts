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
 *   - retries: 1 - retries each test once to absorb transient network/render
 *     flakes (notably WebKit under parallel load). A test that fails twice in
 *     a row is treated as a real failure; a single transient blip is not.
 *   - trace/screenshot/video on failure - evidence when something fails
 *   - navigation 30s / action 15s - the site loads fast (~1s in recon) so
 *     these are generous ceilings, not expected durations
 */

export default defineConfig({
  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: 1,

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