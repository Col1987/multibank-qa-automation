# QA Test Plan - Mobile Trading App

**Test window: 2 weeks** | First public release | iOS & Android

The full formatted version with tables is available as `qa-test-plan.docx`
in this folder.

## 1. Introduction

This test plan covers the QA approach for the first public release of the
mobile trading app on iOS and Android. The product has had no prior QA
function, no test documentation, and no automated coverage. Real user funds
are involved from day one of public release.

The test window is two weeks. This is the single most important constraint
shaping every decision in this plan. A two-week window forces hard
prioritisation, explicit scope cuts, and conscious acceptance of residual
risk. This plan documents those decisions rather than hiding them.

## 2. Scope

### In scope

- Critical user flows on iOS and Android: KYC and onboarding, deposit,
  balance accuracy, order placement, withdrawal
- Cross-device functional testing across the top three iOS versions and a
  representative spread of Android device profiles
- Exploratory testing pass on the critical user flows
- Basic edge case coverage: poor network conditions, app backgrounding
  mid-transaction, OS-level interruptions
- Defect logging, triage support, and verification of fixes
- Automation scaffolding for stabilised critical flows where time permits
- Sign-off against the QA release readiness checklist

### Out of scope for this release

Explicitly deferred to post-launch sprints. Listing these is part of the
plan, not an oversight.

- Full security and penetration testing - basic security review only
- Comprehensive performance and load testing - rate limit and basic
  throughput verification only
- Full accessibility audit
- Full automation coverage - critical flows only in week one
- Full localisation testing for all supported languages and regions
- Cross-functional readiness items owned by engineering, product, legal,
  and operations

## 3. Test approach

Risk-based, top down, manual before automated.

Effort is mapped against impact and likelihood. The top quadrant for a
trading app is unambiguous: anything touching money movement. Those flows
get the bulk of attention. Everything else is secondary.

Manual testing comes first because the build is unstable by definition
during pre-launch development. Automating against a moving target burns
time and produces tests that pass for the wrong reason. Manual execution
gives faster feedback on the critical flows and surfaces what automation
should target once flows stabilise.

Automation runs in parallel for flows that have stabilised - login, view
balance, basic order placement. These become the first regression tests on
day one of public release. The API layer is the highest-return automation
target where endpoints are stable enough: retry logic, idempotency, and
error handling on payment provider calls are well-suited to API-level
coverage.

Exploratory testing fills the gaps that scripted tests cannot. Automation
only tests what was already thought of. A focused exploratory pass on the
critical flows catches the weirder edge cases that account for a
disproportionate share of production incidents.

## 4. Schedule

| Week | Days | Focus |
|------|------|-------|
| Week 1 | Days 1-2 | Walk-throughs with PO and Lead Dev. App in hand on real devices. Initial exploratory pass to build product understanding. Critical flows confirmed and documented. |
| Week 1 | Days 3-5 | Manual execution of critical flows on iOS and Android. Cross-device verification. Defects raised with full context. Automation scaffolding started for stabilised flows. |
| Week 2 | Days 1-3 | Automation of critical flows continues. Targeted exploratory testing on interruption scenarios, network conditions, edge cases. Defect verification as fixes land. API-level automation prioritised on payment and order endpoints. |
| Week 2 | Day 4 | Regression pass on the full critical flow set. Real-money deposit and withdrawal test in production-equivalent environment. Final defect triage. |
| Week 2 | Day 5 | Sign-off against the QA release readiness checklist. Test execution report finalised. Any HIGH waivers recorded. Hand-off to release. |

## 5. Entry & Exit criteria

### Entry criteria for the test window

- Walk-throughs completed with PO and Lead Developer
- App installable on real iOS and Android devices from a known build
- Critical user flows identified and documented
- Access to staging and production-equivalent environments confirmed
- Funded test accounts available for end-to-end money movement verification

### Exit criteria for release sign-off

- All BLOCKER items on the QA release readiness checklist ticked
- Real-money deposit and withdrawal test passed end to end in
  production-equivalent environment
- All open BLOCKER and HIGH defects resolved and re-verified
- Test execution report produced
- Any HIGH waivers recorded with mitigation

## 6. Constraints and accepted residual risk

The two-week window means certain risks from the risk matrix are not fully
mitigated within this release cycle. Those risks are accepted with a plan
to address them in the first sprint post-launch:

- **R7 (insufficient time to automate)** - accepted. Mitigation: manual
  regression scripts cover the gap. Plan: extend automation post-launch.
- **Full performance and load testing** - accepted. Mitigation: rate limit
  configuration and smoke-level perf check. Plan: dedicated performance
  workstream in sprint one post-launch.
- **Full accessibility audit** - accepted. Mitigation: obvious wins
  addressed in week two. Plan: full audit post-launch.
- **Comprehensive security review** - accepted. Mitigation: basic security
  review against common mobile vulnerabilities. Plan: external pen test
  scheduled post-launch.

Accepting risk consciously is not the same as ignoring it. Each accepted
risk has a named follow-up. This plan recommends a hardening sprint
immediately post-launch to address the deferred items before they become
production incidents.

## 7. References

- [QA Release Readiness Checklist](release-readiness-checklist.md)
- [QA Risk Matrix](risk-matrix.md)
- [Task 2 Strategic Answers](task-2-strategic-answers.md)
