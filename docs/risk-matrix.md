# QA Risk Matrix

**Mobile Trading App | iOS & Android | First Public Release**

The full formatted version with colour-coded scoring is available as
`qa-risk-matrix.docx` in this folder.

## Purpose

Quality and product risks the QA function tracks during the run-up to
launch, with the testing approach that mitigates each one. Reviewed weekly
during sprint planning and daily in the final week before release.

## Scoring

- **Critical** - high likelihood and high impact, or medium likelihood and
  high impact on money movement. Requires explicit mitigation and sign-off
  before release.
- **High** - significant risk that requires active mitigation. Cannot be
  ignored.
- **Medium** - manageable with standard test coverage and process
  discipline.
- **Low** - monitored, addressed through normal QA practice.

## Risks

| ID | Risk | Likelihood | Impact | Score | Mitigation / Test Strategy |
|----|------|------------|--------|-------|----------------------------|
| R1 | User deposit appears successful in app but funds do not reach the user's account (reconciliation gap between payment provider and internal ledger) | Medium | High | **Critical** | End-to-end reconciliation test with funded test account in production-equivalent environment. Verify ledger balance matches provider confirmation before sign-off. Manual UAT of deposit flow required pre-launch. |
| R2 | Duplicate transactions caused by user retap on slow network, with missing or broken idempotency on payment endpoints | Medium | High | **Critical** | API-level test cases verifying idempotency key behaviour on payment and order endpoints. Manual test of rapid double-tap on real devices under throttled network. Confirm retry logic uses idempotency keys end to end. |
| R3 | Session or account confusion - user sees another user's balance or transaction history due to caching or session propagation bug | Low | High | **Critical** | Multi-user session tests on shared and rotated devices. Verify cache invalidation on logout. Test session expiry and re-login. Cross-device login scenarios included in critical flow regression. |
| R4 | Critical flow defect ships to production undetected due to incomplete test coverage of edge cases | Medium | High | **Critical** | Risk-based prioritisation of critical flows. Manual + automated coverage of the five money-critical flows. Exploratory testing pass on top flows. Production incidents added to regression suite as they occur. |
| R5 | App crashes or behaves unpredictably on specific Android device models due to fragmentation (memory, screen ratio, OS version) | High | Medium | **High** | Cross-device test matrix covering top Android device profiles via cloud device farm (Firebase Test Lab, BitBar). Manual smoke test on at least one budget device pre-launch. |
| R6 | Automation suite produces false confidence due to flaky tests or tests that pass for the wrong reason | Medium | Medium | **High** | Flake quarantine policy: one flake investigated, two flakes quarantined, two weeks quarantined leads to deletion or rewrite. Pass rate and flake rate tracked. Manual verification of critical flows before sign-off does not rely solely on automation. |
| R7 | Insufficient time to automate before launch leaves regression coverage thin in week one of public release | High | Medium | **High** | Prioritise automation of the critical flows that have stabilised. Document known gaps explicitly. Manual regression scripts prepared for the unautomated flows. Plan to extend automation in the first sprint post-launch. |
| R8 | Build instability during the final week disrupts test execution and reduces confidence in sign-off | Medium | Medium | **High** | Daily smoke test on the latest build. Feature freeze agreed with engineering for the final 3 to 5 days before release. Test against the same build that will be submitted to app stores. |
| R9 | Edge case failures from OS-level interruptions (calls, notifications, biometric prompts) during a transaction | Medium | Medium | **High** | Exploratory test pass dedicated to interruption scenarios on real devices. Document expected behaviour with product for each interruption type. Add critical interruption scenarios to regression. |
| R10 | Test environment behaves differently to production (different data, different payment provider sandbox responses), causing real issues to be missed | Medium | Medium | **High** | Run final pre-launch verification in production-equivalent environment. Use funded test accounts that mirror real user states. Flag environment differences explicitly when reporting test results. |
| R11 | Poor network conditions cause client-side errors that are not handled gracefully (failed deposits showing as successful, transactions appearing to fail when they succeeded) | Medium | Medium | **High** | Network throttling tests on real devices (3G, intermittent, offline). Verify client error handling matches server state. Confirm user-visible status accurately reflects backend reality. |
| R12 | Limited test data variation means edge cases on currencies, amounts, or user types go uncovered | Medium | Low | **Medium** | Parameterise test data where possible. Cover boundary cases (minimum deposit, maximum order, multiple currencies if supported). Document test data assumptions and known gaps. |
| R13 | Defects raised against the wrong flow or with insufficient detail slow down dev triage and rework | Low | Low | **Low** | Defect template enforced: clear reproduction steps, expected vs actual, environment, logs attached. Direct conversation with dev for non-trivial defects before logging. Defects linked to the critical flow being tested for traceability. |

## Notes

This matrix covers QA-owned risks. Risks owned by engineering
(infrastructure, scaling, rollback), product/legal/compliance (regulatory,
app store policy), and operations (support readiness, incident response)
are tracked separately by those functions.

The matrix is a living document. New risks are added as they are identified
through testing, refinement, or production incidents post-launch. Risks are
downgraded once mitigations are verified in place. Risks are not removed
without recorded justification.
