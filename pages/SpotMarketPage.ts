import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { NavigationComponent } from './NavigationComponent';

/**
 * Spot market / explore page (mb.io/en-AE/explore).
 *
 * This is where the "Today's top crypto prices" widget lives.
 * Categories visible at top right: Hot / Gainers / Losers.
 *
 * Each row in the widget contains:
 *   - Icon (coloured circle with asset logo)
 *   - Ticker symbol (e.g. BTC)
 *   - Full name (e.g. Bitcoin)
 *   - Current price in USD
 *   - 24h change % (with directional arrow, colour-coded)
 *   - Sparkline chart
 *
 * Brief test coverage:
 *   - Spot trading section renders
 *   - Trading pairs grouped into categories
 *   - Trading pair entries contain expected data fields
 */
export class SpotMarketPage extends BasePage {
  readonly nav: NavigationComponent;

  // The section title "Spot market"
  readonly sectionTitle: Locator;

  // The widget panel containing "Today's top crypto prices"
  readonly widgetPanel: Locator;

  // The widget heading
  readonly widgetHeading: Locator;

  // Category tabs (Hot / Gainers / Losers)
  readonly categoryTabs: Locator;

  // All trading pair rows in the currently active category
  readonly pairRows: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new NavigationComponent(page);

    this.sectionTitle = page.getByRole('heading', { name: /spot market/i });
    this.widgetHeading = page.getByRole('heading', { name: /today's top crypto prices/i });

    // The widget panel is the container holding the heading + tabs + rows
    // Find it by the heading and walk up to a stable container
    this.widgetPanel = page
      .locator('section, div')
      .filter({ has: this.widgetHeading })
      .first();

    // Tabs sit inside the widget; they have button semantics
    this.categoryTabs = this.widgetPanel.locator('button, a').filter({
      hasText: /^(Hot|Gainers|Losers)$/,
    });

    // Each pair row contains a ticker, price and change %
    // Recon shows them as div-based rows, not a real table
    // Strategy: find rows by their content shape (ticker + price + %)
    this.pairRows = this.widgetPanel
      .locator('div, li, a')
      .filter({ has: page.locator('text=/^\\$[0-9,]+\\.[0-9]+$/') });
  }

  /**
   * Navigate to the spot market page.
   */
  async navigate(): Promise<void> {
    await this.goto('/en-AE/explore');
    await this.waitForStable();
    // Wait for the price data to actually render - the widget shows
    // skeleton loaders until the prices API responds. 
    // We can't assert on rows until at least one price has appeared.
    await this.page.locator('text=/^\\$[0-9,]+\\.[0-9]+$/').first().waitFor({ timeout: 15000 });
  }
  /**
   * Get the text of each category tab.
   * Used to assert Hot / Gainers / Losers are all present.
   */
  async getCategoryTabLabels(): Promise<string[]> {
    const tabs = await this.categoryTabs.all();
    const labels: string[] = [];
    for (const tab of tabs) {
      const text = (await tab.textContent())?.trim();
      if (text) labels.push(text);
    }
    return labels;
  }

  /**
   * Click a category tab by its label.
   */
  async selectCategory(label: 'Hot' | 'Gainers' | 'Losers'): Promise<void> {
    await this.categoryTabs.filter({ hasText: new RegExp(`^${label}$`) }).first().click();
    await this.waitForStable();
  }

  /**
   * Get the count of visible trading pair rows.
   */
  async getRowCount(): Promise<number> {
    return this.pairRows.count();
  }

  /**
   * Inspect the first row to verify it contains all expected fields.
   * Returns an object describing what was found.
   */
  async inspectFirstRow(): Promise<{
    hasTicker: boolean;
    hasPrice: boolean;
    hasChangePercent: boolean;
    hasIcon: boolean;
  }> {
    const row = this.pairRows.first();

    const hasTicker = (await row.locator('text=/^[A-Z]{2,6}$/').count()) > 0;
    const hasPrice = (await row.locator('text=/^\\$[0-9,]+\\.[0-9]+$/').count()) > 0;
    const hasChangePercent = (await row.locator('text=/[0-9]+\\.[0-9]+%/').count()) > 0;
    const hasIcon = (await row.locator('img, svg').count()) > 0;

    return { hasTicker, hasPrice, hasChangePercent, hasIcon };
  }
}