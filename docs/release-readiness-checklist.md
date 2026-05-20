# QA Release Readiness Checklist

**Mobile Trading App | iOS & Android | First Public Release**

The full formatted version with tables is available as
`qa-release-readiness-checklist.docx` in this folder.

## Purpose

This is the QA view for launch readiness, reviewed daily in the final week
and signed off by QA before release. It covers what QA owns and verifies.
Broader launch readiness across engineering, product, and operations is
tracked separately by those functions and consolidated by the release lead.

## Priority key

- **BLOCKER** - QA will not sign off if unticked.
- **HIGH** - strongly required. Waiver only with documented mitigation.
- **STANDARD** - should be complete. Acceptable to ship without if
  compensating controls are known.

## Checklist

| ✓ | Item | Priority |
|---|------|----------|
| ☐ | Critical user flows (KYC, deposit, balance, order placement, withdrawal) manually tested end to end on iOS and Android real devices | BLOCKER |
| ☐ | End-to-end test of a real-money deposit and withdrawal completed in production-equivalent environment with a funded test account | BLOCKER |
| ☐ | All open BLOCKER and HIGH defects from test execution resolved and re-verified | BLOCKER |
| ☐ | Automated regression suite covers the critical flows and runs in CI | HIGH |
| ☐ | Cross-device coverage verified across top three iOS versions and a representative spread of Android devices | HIGH |
| ☐ | Exploratory testing pass completed against top user flows with findings logged and triaged | HIGH |
| ☐ | Edge case coverage verified for poor network, app backgrounding mid-transaction, and OS-level interruptions | STANDARD |
| ☐ | Test execution report produced with pass/fail summary, evidence captured, and known issues documented | STANDARD |

## QA Sign-Off

All BLOCKER items must be ticked before QA signs off. Any HIGH waivers must
be recorded in the waivers log below.

| QA Engineer | Signed | Date |
|-------------|--------|------|
|             | ☐      |      |

## Waivers Log

Any HIGH item signed off without being ticked must be recorded here.

| Item waived | Accepted by | Mitigation | Date |
|-------------|-------------|------------|------|
|             |             |            |      |
