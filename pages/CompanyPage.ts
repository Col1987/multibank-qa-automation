import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { NavigationComponent } from './NavigationComponent';

/**
 * Company page (mb.io/en-AE/company).
 *
 * Recon finding: "Why MultiBank" is NOT a separate page - it is a section
 * within the main Company page. The page is long-scrolling with multiple
 * sections covering company info, regulations, security, etc.
 *
 * Brief requirement: "About Us > Why MultiBank page renders all expected
 * components with correct headings and section text."
 *
 * Strategy: verify the page loads, verify key headings are present,
 * verify the page contains substantive content (not blank).
 */
export class CompanyPage extends BasePage {
  readonly nav: NavigationComponent;

  // All section headings (H1, H2, H3)
  readonly allHeadings: Locator;
  readonly h1Headings: Locator;
  readonly h2Headings: Locator;

  // Main page content area
  readonly mainContent: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavigationComponent(page);

    this.allHeadings = page.locator('h1, h2, h3, h4');
    this.h1Headings = page.locator('h1');
    this.h2Headings = page.locator('h2');
    this.mainContent = page.locator('main, [role="main"]').first();
  }

  /**
   * Navigate to the company page.
   */
  async navigate(): Promise<void> {
    await this.goto('/en-AE/company');
    await this.waitForStable();
  }

  /**
   * Get all heading text from the page in document order.
   */
  async getAllHeadings(): Promise<string[]> {
    const headings = await this.allHeadings.all();
    const texts: string[] = [];
    for (const h of headings) {
      const text = (await h.textContent())?.trim();
      if (text) texts.push(text);
    }
    return texts;
  }

  /**
   * Get the count of section headings.
   * Used to assert the page is content-rich, not a blank/error page.
   */
  async getHeadingCount(): Promise<number> {
    return this.allHeadings.count();
  }
}