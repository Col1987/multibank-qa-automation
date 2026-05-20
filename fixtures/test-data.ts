/**
 * Centralised test data
 *
 * All test inputs and expected values live here so that:
 *   1. Tests stay clean and read like specifications
 *   2. Updates to URLs, nav items, or content go in one place
 *   3. Parameterised tests (brief bonus item) have a structured data source
 *
 * Data captured during reconnaissance against mb.io live site.
 */

export const SITE = {
  baseUrl: 'https://mb.io',
  localisedBase: 'https://mb.io/en-AE',
  defaultLocalePath: '/en',
  observedLocalePath: '/en-AE',
} as const;

/**
 * Top navigation inventory - captured from live site recon.
 *
 * Note on URLs: nav <a> tags hardcode /en/ paths, but the live site
 * redirects to /en-AE/ based on geo. Tests handle this by accepting
 * either path or following redirects.
 */
export const NAV_ITEMS = [
  {
    label: 'Explore',
    href: '/en/explore',
    isExternal: false,
    opensInNewTab: false,
  },
  {
    label: 'Features',
    href: '/en/features',
    isExternal: false,
    opensInNewTab: false,
  },
  {
    label: 'OTC Desk',
    href: '/en/features/otc-desk',
    isExternal: false,
    opensInNewTab: false,
  },
  {
    label: 'Company',
    href: '/en/company',
    isExternal: false,
    opensInNewTab: false,
  },
  {
    label: 'Support',
    href: '/en/support',
    isExternal: false,
    opensInNewTab: false,
  },
  {
    label: '$MBG',
    href: 'https://token.multibankgroup.com',
    isExternal: true,
    opensInNewTab: true,
  },
] as const;

/**
 * Header CTAs - separate from nav items because they have different
 * behaviour (both external, both open in new tab, both go to trade.mb.io)
 */
export const HEADER_CTAS = [
  {
    label: 'Sign in',
    hrefStartsWith: 'https://trade.mb.io/login',
    isExternal: true,
    opensInNewTab: true,
  },
  {
    label: 'Sign up',
    hrefStartsWith: 'https://trade.mb.io/register',
    isExternal: true,
    opensInNewTab: true,
  },
] as const;

/**
 * Viewport sizes for cross-viewport testing.
 * Mobile breakpoint at 1019px confirmed via recon.
 */
export const VIEWPORTS = {
  desktopLarge: { width: 1920, height: 1080 },
  desktopStandard: { width: 1440, height: 900 },
  desktopSmall: { width: 1280, height: 800 },
  tabletLandscape: { width: 1024, height: 768 },
  mobileBreakpoint: { width: 1019, height: 768 },
  mobilePortrait: { width: 375, height: 812 },
} as const;

/**
 * Supported languages - confirmed via recon.
 * Language selector switches URL path from /en/ to /es/ etc.
 */
export const SUPPORTED_LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'Portuguese',
  'Taiwanese',
  'Turkish',
  'Arabic',
  'Italian',
  'Russian',
  'Chinese',
  'German',
] as const;

/**
 * Spot market - data captured from recon screenshots.
 * Categories are tabs at the top right of the widget.
 */
export const SPOT_MARKET = {
  url: '/en-AE/explore',
  categoryTabs: ['Hot', 'Gainers', 'Losers'] as const,
  defaultCategory: 'Hot',
  expectedFieldsPerRow: [
    'icon',
    'ticker',
    'name',
    'price',
    'changePercent',
    'sparkline',
  ] as const,
};

/**
 * Asset detail page (clicking BTC from spot market lands here)
 */
export const ASSET_DETAIL = {
  urlPattern: /\/en-AE\/explore\/[A-Z]+$/,
  sampleAssetUrl: '/en-AE/explore/BTC',
};

/**
 * Company page (Why MultiBank lives as a section within this page)
 */
export const COMPANY_PAGE = {
  url: '/en-AE/company',
  expectedKeywords: ['MultiBank', 'Group', 'regulated'],
};

/**
 * Download app - the "Download the app" button is a Branch.io smart link
 * that routes to the correct app store based on user-agent.
 *
 * Brief scope note: brief expects separate App Store and Google Play badges.
 * Reality: single smart link. README documents this scope decision.
 */
export const APP_DOWNLOAD = {
  downloadButtonHref: 'https://mbio.go.link/6OW91',
  openAccountButtonHref: 'https://trade.mb.io/register',
};

/**
 * Invalid routes for 404/error handling tests (brief scenario 4.1)
 */
export const INVALID_ROUTES = [
  '/this-page-does-not-exist-asdf123',
  '/en-AE/totally-fake-page-xyz',
  '/random/nested/garbage/path',
];