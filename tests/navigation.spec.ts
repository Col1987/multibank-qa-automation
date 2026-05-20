import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { NAV_ITEMS, VIEWPORTS, HEADER_CTAS } from '../fixtures/test-data';

/**
 * Brief scenario 1: Navigation & Layout
 *
 *   - Top navigation renders with all expected items visible
 *   - Each navigation item links to the correct destination
 *   - Navigation behaves correctly at standard desktop viewport sizes
 */

test.describe('Navigation & Layout', () => {
  let home: HomePage;

  test.beforeEach(async ({ page }) => {
    home = new HomePage(page);
    await home.navigate();
  });

  test('top navigation renders and contains all expected items', async () => {
    await expect(home.nav.navLandmark).toBeVisible();

    const labels = await home.nav.getNavLinkLabels();
    const expectedLabels = NAV_ITEMS.map((item) => item.label);

    for (const expected of expectedLabels) {
      expect(labels).toContain(expected);
    }
  });

  test('logo is visible and links to the home page', async () => {
    await expect(home.nav.logo).toBeVisible();

    const logoHref = await home.nav.logo.getAttribute('href');
    expect(logoHref).toBe('/');
  });

  /**
   * Parameterised test - one assertion per nav item.
   * Brief bonus: "Parameterise test data".
   */
  for (const navItem of NAV_ITEMS) {
    test(`nav link "${navItem.label}" has correct href and target behaviour`, async () => {
      const href = await home.nav.getNavLinkHref(navItem.label);
      expect(href, `href for ${navItem.label}`).toBeTruthy();

      if (navItem.isExternal) {
        expect(href!).toContain(navItem.href);
      } else {
        expect(href!).toContain(navItem.href);
      }

      const target = await home.nav.getNavLinkTarget(navItem.label);
      if (navItem.opensInNewTab) {
        expect(target, `${navItem.label} should open in new tab`).toBe('_blank');
      } else {
        expect(target, `${navItem.label} should NOT open in new tab`).toBeNull();
      }
    });
  }

  test('Sign in and Sign up CTAs are visible and point to trade.mb.io', async () => {
    await expect(home.nav.signInButton).toBeVisible();
    await expect(home.nav.signUpButton).toBeVisible();

    for (const cta of HEADER_CTAS) {
      const button = cta.label === 'Sign in' ? home.nav.signInButton : home.nav.signUpButton;
      const href = await button.getAttribute('href');
      expect(href).toContain(cta.hrefStartsWith);

      const target = await button.getAttribute('target');
      expect(target).toBe('_blank');
    }
  });

  test('navigation renders correctly at large desktop viewport (1920x1080)', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktopLarge);
    await home.waitForStable();

    await expect(home.nav.navLandmark).toBeVisible();
    const labels = await home.nav.getNavLinkLabels();
    expect(labels.length).toBeGreaterThanOrEqual(NAV_ITEMS.length);
    await expect(home.nav.mobileMenuTrigger).toBeHidden();
  });

  test('navigation renders correctly at standard laptop viewport (1440x900)', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktopStandard);
    await home.waitForStable();

    await expect(home.nav.navLandmark).toBeVisible();
    const labels = await home.nav.getNavLinkLabels();
    expect(labels.length).toBeGreaterThanOrEqual(NAV_ITEMS.length);
  });

  test('navigation renders correctly at small laptop viewport (1280x800)', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktopSmall);
    await home.waitForStable();

    await expect(home.nav.navLandmark).toBeVisible();
    const labels = await home.nav.getNavLinkLabels();
    expect(labels.length).toBeGreaterThanOrEqual(NAV_ITEMS.length);
  });
});