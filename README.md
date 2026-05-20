# MultiBank QA Automation - Coding Challenge

QA automation framework built for the MultiBank QA Engineer assessment.
Covers Task 1 (Web UI automation framework) and links to Task 2 (QA Strategy
& Thinking) deliverables.

## Quick start

Pre-requisites: Node.js LTS (v22+) and npm.

```bash
npm install
npx playwright install --with-deps
npm test
```

That runs the full suite across Chromium, Firefox, and WebKit.
The HTML report opens at `playwright-report/index.html` after the run.

## Common commands

```bash
npm test                  # All browsers
npm run test:chromium     # Chromium only
npm run test:firefox      # Firefox only
npm run test:webkit       # WebKit only
npm run test:mobile       # Mobile Chrome (viewport regression)
npm run test:headed       # Run with browser UI visible
npm run test:debug        # Step through with the Playwright inspector
npm run test:ui           # Interactive Playwright UI mode
npm run report            # Open the last HTML report
```

## Scope decision: target URL

The brief specifies `https://trade.mb.io/` as the target application and
states that all required scenarios are completable without logging in.

During reconnaissance, `trade.mb.io` was confirmed as authentication-gated -
any anonymous request to the domain redirects to `/login`. The brief also
explicitly prohibits creating accounts or submitting personal information.

Given this constraint, the test suite is structured against `https://mb.io/`,
which is MultiBank's publicly-accessible web property and where the scenarios
described in the brief (top navigation, spot trading display, marketing
banners, About Us > Why MultiBank, app store links) are actually rendered
for anonymous users.

This was raised with the hiring contact via email and the test suite was
structured to proceed on this basis pending response. The alternative -
silently testing against a URL where the brief's scenarios are not
anonymously accessible - would produce meaningless results.

## Mapping to brief scenarios

| Brief scenario group | Test file | Coverage |
|---|---|---|
| 1. Navigation & Layout | `tests/navigation.spec.ts` | Top nav rendering, link destinations (parameterised per nav item), viewport behaviour at large/standard/small desktop sizes |
| 2. Trading Functionality | `tests/trading.spec.ts` | Spot market widget rendering, Hot/Gainers/Losers category grouping, expected data fields per row (ticker, price, change %, icon) |
| 3. Content & Links | `tests/content.spec.ts` | Marketing banners on homepage, app download smart link resolution, Company page rendering with substantive content |
| 4. Negative & Edge Cases | `tests/edge-cases.spec.ts` | Invalid route 404 handling, internal link broken-link detection, mobile viewport regression at 375px and the recon-confirmed 1019px breakpoint |

## Framework design decisions

### Why Playwright + TypeScript

- Cross-browser native (Chromium, Firefox, WebKit) - covers the brief's
  cross-browser evidence requirement without bolting on third-party tools
- Built-in auto-waiting reduces flakiness in dynamic content
- First-class network interception supports the API/network bonus item
- TypeScript adds compile-time safety and signals maintainability intent

### Page Object Model

Every page on `mb.io` we test has a class in `pages/`. Classes hold
selectors and methods. Tests use the methods, not raw selectors. When the
site changes its HTML, we fix the selector in one place rather than every
test that touches that page.

### Selector strategy

Preference order:
1. Semantic / role-based (`getByRole`, `getByText`)
2. Stable `aria-label` attributes (`nav[aria-label="Main"]`,
   `a[aria-label="Home"]`)
3. `data-slot` / `data-button-type` attributes (used on Sign in / Sign up
   buttons and download CTAs - more stable than Tailwind utility classes)
4. Text content as a last resort

CSS class selectors are avoided. The site uses Tailwind with utility classes
that change frequently in development - tests that target them would be
brittle.

### Parameterised test data

`fixtures/test-data.ts` is the single source of truth for nav inventory,
expected URLs, viewport sizes, supported languages, and other test inputs.
Tests reference this fixture rather than hardcoding values. Brief bonus
item covered.

### Cross-browser & cross-viewport

`playwright.config.ts` defines four projects:

- `chromium`, `firefox`, `webkit` - desktop browsers
- `Mobile Chrome` - emulates Pixel 5 for mobile viewport regression

Each project runs the full suite. CI runs them in parallel via a matrix
strategy.

### CI integration

`.github/workflows/playwright.yml` runs the suite on every push and pull
request to `main`, across all three desktop browsers in parallel. HTML
reports and JSON results are uploaded as artifacts for review. Brief bonus
item covered.

## Assumptions made

- The site is publicly accessible with no IP/geo restrictions blocking
  CI runs. Tests use `mb.io/en-AE` paths because the site auto-localises
  to `en-AE` for the test author's location (Dubai)
- Prices on the spot market widget update via WebSocket - tests verify
  presence and format of price fields, not specific values, to avoid
  flakiness from live data
- The Branch.io smart link (`mbio.go.link`) used for app download routes
  to the appropriate app store - tests verify the link resolves
  successfully and lands on a known destination, rather than testing
  per-platform routing (which would require user-agent spoofing)

## Out of scope

Explicitly not covered in this submission:

- Authenticated trading flows on trade.mb.io (auth-gated per brief)
- Real money or order placement flows
- Full performance and load testing
- Full accessibility audit (basic semantic-selector coverage only)
- Visual regression baselining (mentioned as bonus, deferred for time)
- Per-platform app store routing for the download smart link

## Repository structure

multibank-qa-automation/
├── .github/workflows/
│   └── playwright.yml          CI workflow
├── tests/
│   ├── navigation.spec.ts      Brief scenario 1
│   ├── trading.spec.ts         Brief scenario 2
│   ├── content.spec.ts         Brief scenario 3
│   └── edge-cases.spec.ts      Brief scenario 4
├── pages/
│   ├── BasePage.ts             Shared page object base class
│   ├── HomePage.ts             mb.io landing page
│   ├── NavigationComponent.ts  Top nav (shared across pages)
│   ├── SpotMarketPage.ts       /en-AE/explore page
│   └── CompanyPage.ts          /en-AE/company page
├── fixtures/
│   └── test-data.ts            Parameterised test data
├── utils/
│   └── helpers.ts              HTTP link checking utilities
├── docs/
│   ├── task-2-strategic-answers.md
│   ├── test-plan.md
│   ├── release-readiness-checklist.md
│   └── risk-matrix.md
├── playwright.config.ts        Test runner config
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md

## Task 2 - QA Strategy & Thinking

The five written responses and the supporting artifacts (test plan,
release readiness checklist, risk matrix) live in `docs/`:

- [Task 2 - Strategic Answers](docs/task-2-strategic-answers.md)
- [QA Test Plan](docs/test-plan.md)
- [QA Release Readiness Checklist](docs/release-readiness-checklist.md)
- [QA Risk Matrix](docs/risk-matrix.md)

## Author

Colin Young