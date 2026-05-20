import { Page, expect } from '@playwright/test';

/**
 * Base class for all page objects.
 *
 * Why this exists:
 *   - Every page needs navigation, URL checking, and common waits
 *   - Putting these on a base class avoids duplication across pages
 *   - When the site introduces site-wide changes (e.g. cookie banner),
 *     we handle it here once rather than in every page object
 *
 * Concrete page objects extend this class and add page-specific
 * methods and selectors.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /**
   * Navigate to a path relative to the configured base URL.
   * Returns the URL we actually landed on (after redirects).
   */
  async goto(path: string = '/'): Promise<string> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    return this.page.url();
  }

  /**
   * Get the current URL after any redirects have settled.
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /**
   * Get the page title (browser tab text).
   */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /**
   * Wait for the page to be visually stable.
   * Used before screenshot or layout assertions.
   */
  async waitForStable(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    // Small grace period for animations / late-loading content
    await this.page.waitForTimeout(500);
  }

  /**
   * Assert that we are on the expected URL path.
   * Accepts both /en/ and /en-AE/ variations because the site
   * does geo-based locale redirects.
   */
  async expectUrlMatches(pathPattern: string | RegExp): Promise<void> {
    if (typeof pathPattern === 'string') {
      expect(this.page.url()).toContain(pathPattern);
    } else {
      expect(this.page.url()).toMatch(pathPattern);
    }
  }

  /**
   * Take a screenshot for evidence capture.
   * Used in tests to grab visual proof of state.
   */
  async screenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `test-results/screenshots/${name}.png`,
      fullPage: true,
    });
  }
}