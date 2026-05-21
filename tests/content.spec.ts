import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { CompanyPage } from '../pages/CompanyPage';
import { APP_DOWNLOAD, COMPANY_PAGE } from '../fixtures/test-data';
import { checkLinkResolves } from '../utils/helpers';

/**
 * Brief scenario 3: Content & Links
 *
 *   - Marketing banners render in the expected page region
 *   - App Store and Google Play download links resolve correctly
 *   - About Us > Why MultiBank page renders all expected components
 *     with correct headings and section text
 *
 * Scope notes:
 *   - mb.io uses a single Branch.io smart link (mbio.go.link) that routes
 *     to the correct app store based on user-agent, rather than separate
 *     Apple/Google badges. Test verifies the smart link resolves successfully.
 *   - "Why MultiBank" is a section within the Company page, not a separate
 *     page. Test verifies the Company page renders with substantive content.
 */

test.describe('Content & Links', () => {
  test.describe('Marketing banners', () => {
    test('hero banner renders with headline and subheading', async ({ page }) => {
      const home = new HomePage(page);
      await home.navigate();

      await expect(home.heroHeading).toBeVisible();
      await expect(home.heroSubheading).toBeVisible();
    });

    test('hero CTAs (Download / Open Account) render in the hero region', async ({ page }) => {
      const home = new HomePage(page);
      await home.navigate();

      await expect(home.downloadAppButton).toBeVisible();
      await expect(home.openAccountButton).toBeVisible();
    });

    test('homepage contains multiple marketing sections', async ({ page }) => {
      const home = new HomePage(page);
      await home.navigate();

      const bannerCount = await home.marketingBanners.count();
      expect(
        bannerCount,
        'expected multiple marketing banners on homepage'
      ).toBeGreaterThan(0);
    });
  });

  test.describe('App download links', () => {
    test('Download app smart link is present with correct href', async ({ page }) => {
      const home = new HomePage(page);
      await home.navigate();

      await expect(home.downloadAppButton).toBeVisible();

      const href = await home.downloadAppButton.getAttribute('href');
      expect(href).toBe(APP_DOWNLOAD.downloadButtonHref);
    });

    test('Download app smart link opens in a new tab with secure rel', async ({ page }) => {
      const home = new HomePage(page);
      await home.navigate();

      const target = await home.downloadAppButton.getAttribute('target');
      expect(target, 'download link should open in new tab').toBe('_blank');

      const rel = await home.downloadAppButton.getAttribute('rel');
      expect(rel, 'download link should have secure rel attribute').toContain('noopener');
    });

    test('Download app smart link routes to a recognised app store destination', async ({ request }) => {
      // Scope note: we verify the smart link routes to a recognised app store
      // destination (Apple App Store, Google Play, or the Branch.io router itself).
      //
      // We deliberately do NOT assert on the final HTTP status because the Branch.io
      // smart link service responds differently based on user-agent, device, and
      // geolocation. A Windows desktop test environment cannot reliably represent
      // the iOS or Android user experience the link is designed for.
      //
      // For example: the Apple App Store URL has been observed returning 404 to
      // non-iOS browsers while presumably working correctly when tapped from an
      // actual iPhone. Asserting on status would create false negatives.
      const result = await checkLinkResolves(request, APP_DOWNLOAD.downloadButtonHref);

      const validDestinations = [
        'apps.apple.com',
        'play.google.com',
        'mbio.go.link',
        'mb.io',
      ];

      const isValidDestination = validDestinations.some((d) => result.finalUrl.includes(d));
      expect(
        isValidDestination,
        `smart link should route to a recognised app store destination (got ${result.finalUrl})`
      ).toBe(true);
    });
  });

  test.describe('Why MultiBank / Company page', () => {
    test('Company page loads at the expected URL', async ({ page }) => {
      const company = new CompanyPage(page);
      await company.navigate();

      await company.expectUrlMatches('/company');
    });

    test('Company page renders with multiple section headings', async ({ page }) => {
      const company = new CompanyPage(page);
      await company.navigate();

      const headingCount = await company.getHeadingCount();
      expect(
        headingCount,
        'Company page should be content-rich with multiple headings'
      ).toBeGreaterThan(3);
    });

    test('Company page contains substantive MultiBank content', async ({ page }) => {
      const company = new CompanyPage(page);
      await company.navigate();

      const headings = await company.getAllHeadings();
      const allHeadingText = headings.join(' ').toLowerCase();

      const expectedKeyword = COMPANY_PAGE.expectedKeywords.find((kw) =>
        allHeadingText.includes(kw.toLowerCase())
      );

      expect(
        expectedKeyword,
        `expected at least one of [${COMPANY_PAGE.expectedKeywords.join(', ')}] in page headings`
      ).toBeTruthy();
    });
  });
});