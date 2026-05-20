import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { NavigationComponent } from './NavigationComponent';

/**
 * mb.io home / landing page.
 *
 * The landing page contains:
 *   - The shared navigation (modelled as a component)
 *   - Hero section with "Crypto for everyone" headline
 *   - Download/Open Account CTAs
 *   - Marketing banners scattered down the page
 *   - Footer
 */
export class HomePage extends BasePage {
  readonly nav: NavigationComponent;

  // Hero
  readonly heroHeading: Locator;
  readonly heroSubheading: Locator;

  // Primary CTAs in the hero
  readonly downloadAppButton: Locator;
  readonly openAccountButton: Locator;

  // Marketing banner containers (multiple may exist)
  readonly marketingBanners: Locator;

  // All links on the page (for broken link detection)
  readonly allLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavigationComponent(page);

    this.heroHeading = page.getByRole('heading', { name: /crypto for everyone/i });
    this.heroSubheading = page.locator('p', {
      hasText: /Simple, secure and speedy/i,
    });

    this.downloadAppButton = page.locator('a[data-button-type="download"]');
    this.openAccountButton = page.locator('a[data-slot="button"]', {
      hasText: /open an account/i,
    });

    // Marketing banners: look for sections that contain promotional CTAs
    // or distinctive marketing language. This is intentionally broad
    // because the recon couldn't pin down a specific class.
    this.marketingBanners = page.locator('section, div').filter({
      has: page.locator('h1, h2, h3').filter({ hasText: /crypto|trade|tokenized|backed by|real/i }),
    });

    this.allLinks = page.locator('a[href]');
  }

  /**
   * Navigate to the home page.
   */
  async navigate(): Promise<void> {
    await this.goto('/en-AE');
    await this.waitForStable();
  }

  /**
   * Get all link hrefs on the page.
   * Used for broken link detection test.
   */
  async getAllLinkHrefs(): Promise<string[]> {
    const links = await this.allLinks.all();
    const hrefs: string[] = [];
    for (const link of links) {
      const href = await link.getAttribute('href');
      if (href) hrefs.push(href);
    }
    return hrefs;
  }
}