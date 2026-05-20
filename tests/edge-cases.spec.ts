import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { INVALID_ROUTES, VIEWPORTS, SITE } from '../fixtures/test-data';
import { checkLinkResolves, filterCheckableLinks, resolveUrl } from '../utils/helpers';

/**
 * Brief scenario 4: Negative & Edge Cases
 *
 * Brief requires at least 2 of these 4 - we cover 3:
 *   - 4.1 Invalid route handling
 *   - 4.2 Broken link detection across navigation links
 *   - 4.3 Viewport regression at a mobile breakpoint
 *
 * Not covered:
 *   - Content loading timeout - meaningful coverage of this would require
 *     network throttling at the framework level, which adds complexity
 *     beyond the scope here. Would be a good post-launch addition.
 */

test.describe('Negative & Edge Cases', () => {
  test.describe('Invalid route handling', () => {
    for (const invalidPath of INVALID_ROUTES) {
      test(`invalid route "${invalidPath}" returns a 404 status`, async ({ page }) => {
        const response = await page.goto(invalidPath, { waitUntil: 'domcontentloaded' });

        expect(response, 'page should produce a response').toBeTruthy();
        expect(
          response!.status(),
          `invalid route "${invalidPath}" should return 404`
        ).toBe(404);
      });
    }

    test('invalid route page still renders site chrome (does not white-screen)', async ({ page }) => {
      await page.goto(INVALID_ROUTES[0], { waitUntil: 'domcontentloaded' });

      const bodyText = await page.locator('body').textContent();
      expect(
        bodyText?.length,
        '404 page should not be blank'
      ).toBeGreaterThan(20);
    });
  });

  test.describe('Broken link detection', () => {
    test('all internal links on the homepage resolve successfully', async ({ page, request }) => {
      const home = new HomePage(page);
      await home.navigate();

      const allHrefs = await home.getAllLinkHrefs();
      const checkable = filterCheckableLinks(allHrefs);

      const internalLinks = checkable
        .map((href) => resolveUrl(href, SITE.baseUrl))
        .filter((url) => url.includes('mb.io') && !url.includes('trade.mb.io'))
        .filter((url, index, arr) => arr.indexOf(url) === index)
        .slice(0, 20);

      const brokenLinks: { url: string; status: number }[] = [];

      for (const url of internalLinks) {
        const result = await checkLinkResolves(request, url);
        if (!result.ok) {
          brokenLinks.push({ url, status: result.status });
        }
      }

      expect(
        brokenLinks,
        `broken links found: ${JSON.stringify(brokenLinks, null, 2)}`
      ).toEqual([]);
    });

    test('homepage has a reasonable number of links (sanity check)', async ({ page }) => {
      const home = new HomePage(page);
      await home.navigate();

      const allHrefs = await home.getAllLinkHrefs();
      const checkable = filterCheckableLinks(allHrefs);

      expect(checkable.length, 'homepage should have multiple links').toBeGreaterThan(5);
    });
  });

  test.describe('Mobile viewport regression', () => {
    test('homepage renders at mobile portrait viewport (375x812)', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.mobilePortrait);

      const home = new HomePage(page);
      await home.navigate();

      await expect(home.heroHeading).toBeVisible();
      await expect(home.nav.logo).toBeVisible();
    });

    test('mobile menu trigger (hamburger) is visible at mobile viewport', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.mobilePortrait);

      const home = new HomePage(page);
      await home.navigate();

      await expect(home.nav.mobileMenuTrigger).toBeVisible();
    });

    test('desktop navigation links are hidden at mobile viewport', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.mobilePortrait);

      const home = new HomePage(page);
      await home.navigate();

      await expect(home.nav.navLandmark).toBeHidden();
    });

    test('navigation collapses at recon-documented breakpoint (1019px)', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.mobileBreakpoint);

      const home = new HomePage(page);
      await home.navigate();

      await expect(home.nav.mobileMenuTrigger).toBeVisible();
    });

    test('no horizontal scroll at mobile viewport', async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.mobilePortrait);

      const home = new HomePage(page);
      await home.navigate();

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });

      expect(hasHorizontalScroll, 'mobile page should not have horizontal scroll').toBe(false);
    });
  });
});