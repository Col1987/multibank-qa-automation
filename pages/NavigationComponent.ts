import { Page, Locator } from '@playwright/test';

/**
 * Top navigation component.
 *
 * The nav appears on every page so it's modelled as a component, not a page.
 * Tests that involve navigation create one of these against the current page.
 *
 * Selectors are based on live-site recon:
 *   - <nav aria-label="Main"> wraps the nav links
 *   - <a aria-label="Home"> is the logo link
 *   - data-slot="button" on Sign in / Sign up CTAs
 *   - data-slot="sheet-trigger" on the mobile hamburger
 *   - data-slot="popover-trigger" on the QR code download icon
 *
 * Resilient strategy: prefer role-based and aria-label selectors over
 * Tailwind classes. The Tailwind classes change frequently in dev;
 * aria labels are part of the semantic contract.
 */
export class NavigationComponent {
  readonly page: Page;

  // The nav landmark itself
  readonly navLandmark: Locator;

  // Logo
  readonly logo: Locator;

  // All nav links (Explore, Features, OTC Desk, Company, Support, $MBG)
  readonly allNavLinks: Locator;

  // CTAs
  readonly signInButton: Locator;
  readonly signUpButton: Locator;

  // Mobile menu trigger (appears at <= 1019px)
  readonly mobileMenuTrigger: Locator;

  // QR code / download popover trigger
  readonly downloadPopoverTrigger: Locator;

  // Language selector trigger
  readonly languageSelectorTrigger: Locator;

  constructor(page: Page) {
    this.page = page;

    this.navLandmark = page.locator('nav[aria-label="Main"]');
    this.logo = page.locator('a[aria-label="Home"]:visible').first();
    this.allNavLinks = this.navLandmark.locator('a');
    this.signInButton = page.locator('a[data-slot="button"]', { hasText: 'Sign in' });
    this.signUpButton = page.locator('a[data-slot="button"]', { hasText: 'Sign up' });
    this.mobileMenuTrigger = page.locator('button[data-slot="sheet-trigger"]');

    // Multiple popover triggers exist in the header (language + QR code)
    // The QR/download one specifically has the download arrow icon
    this.downloadPopoverTrigger = page
      .locator('[data-slot="popover-trigger"]')
      .filter({ has: page.locator('svg path[d*="M15.75 10.75"]') });

    // Language selector is the other popover-trigger - has globe icon
    this.languageSelectorTrigger = page
      .locator('[data-slot="popover-trigger"]')
      .filter({ has: page.locator('svg path[d*="M6.277 13.177"]') });
  }

  /**
   * Get the visible text of all nav links.
   * Used to assert the nav inventory matches expectations.
   */
  async getNavLinkLabels(): Promise<string[]> {
    const links = await this.allNavLinks.all();
    const labels: string[] = [];
    for (const link of links) {
      const text = (await link.textContent())?.trim();
      if (text) labels.push(text);
    }
    return labels;
  }

  /**
   * Get the href attribute of a specific nav link by its visible text.
   */
  async getNavLinkHref(label: string): Promise<string | null> {
    return this.allNavLinks.filter({ hasText: label }).first().getAttribute('href');
  }

  /**
   * Get the target attribute of a specific nav link.
   * Returns null if no target is set (i.e. opens in same tab).
   */
  async getNavLinkTarget(label: string): Promise<string | null> {
    return this.allNavLinks.filter({ hasText: label }).first().getAttribute('target');
  }

  /**
   * Click a nav link by its visible text.
   */
  async clickNavLink(label: string): Promise<void> {
    await this.allNavLinks.filter({ hasText: label }).first().click();
  }

  /**
   * Click the logo to return to home.
   */
  async clickLogo(): Promise<void> {
    await this.logo.click();
  }
}