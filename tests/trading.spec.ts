import { test, expect } from '@playwright/test';
import { SpotMarketPage } from '../pages/SpotMarketPage';
import { SPOT_MARKET } from '../fixtures/test-data';

/**
 * Brief scenario 2: Trading Functionality
 *
 *   - Spot trading section renders and displays trading pairs
 *   - Trading pairs are correctly grouped into categories
 *   - Trading pair entries contain the expected data fields
 *
 * Scope note: trade.mb.io is auth-gated; this scenario is tested against
 * mb.io/en-AE/explore which is the public market data widget showing
 * top crypto prices. See README scope decision section.
 */

test.describe('Trading Functionality', () => {
  let spotMarket: SpotMarketPage;

  test.beforeEach(async ({ page }) => {
    spotMarket = new SpotMarketPage(page);
    await spotMarket.navigate();
  });

  test('spot market page renders with the title and widget', async () => {
    await expect(spotMarket.sectionTitle).toBeVisible();
    await expect(spotMarket.widgetHeading).toBeVisible();
  });

  test('spot market displays trading pairs', async () => {
    const rowCount = await spotMarket.getRowCount();
    expect(rowCount, 'expected at least one trading pair row to render').toBeGreaterThan(0);
  });

  test('trading pairs are grouped into the expected categories', async () => {
    const labels = await spotMarket.getCategoryTabLabels();

    for (const expectedCategory of SPOT_MARKET.categoryTabs) {
      expect(
        labels,
        `category "${expectedCategory}" should be present`
      ).toContain(expectedCategory);
    }
  });

  /**
   * Parameterised test - one for each category tab
   * Verifies clicking each category produces a populated list
   */
  for (const category of SPOT_MARKET.categoryTabs) {
    test(`category "${category}" displays trading pairs when selected`, async () => {
      await spotMarket.selectCategory(category);

      const rowCount = await spotMarket.getRowCount();
      expect(
        rowCount,
        `category "${category}" should display at least one row`
      ).toBeGreaterThan(0);
    });
  }

  test('trading pair entry contains the expected data fields', async () => {
    const inspection = await spotMarket.inspectFirstRow();

    expect(inspection.hasTicker, 'row should contain a ticker symbol').toBe(true);
    expect(inspection.hasPrice, 'row should contain a price in $ format').toBe(true);
    expect(inspection.hasChangePercent, 'row should contain a 24h change %').toBe(true);
    expect(inspection.hasIcon, 'row should contain an icon').toBe(true);
  });
});