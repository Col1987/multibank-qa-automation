# Task 2 - QA Strategy & Thinking

**Mobile Trading App | 2 Weeks to Launch | No Existing QA | Real User Funds**

---

## 1. Where do I start?

Not with a test plan. Not with a tool decision. With a walk-through.

Day one I want an hour each with the Product Owner and the Lead Developer,
separately. Their answers will differ and the gap is where the risk lives.
I need to understand what the app actually does, where user funds physically
sit, what the critical user flows are, what currently keeps breaking, and
what tooling we have available for real device coverage, emulators, and CI.

After those conversations the app goes on a real device in my hands. Not a
simulator. I will spend the rest of day one and most of day two using the
app like a user would, trying to confuse it, noting what feels off. No tests
written, no tickets logged. Just observation.

The single most useful question I will ask in that first hour: walk me
through what happens, end to end, when a user deposits one hundred dollars.
If the team cannot give a clean answer, the testing problem is much bigger
than two weeks can fix, and I am raising flags upward before I touch
anything else.

## 2. How would I approach testing this app?

Risk-based, top down, manual before automated.

First I map the testing effort against impact and likelihood. The top
quadrant for a trading app is unambiguous: anything touching money movement.
KYC and onboarding, deposit, balance accuracy, order placement, withdrawal.
Those flows get the bulk of attention. Everything else is secondary.

Manual testing comes first. This is unpopular but I will defend it. The
build is unstable by definition because the dev team is still shipping
features. Automating against a moving target burns time and gives false
confidence when tests pass for the wrong reason. I would rather hammer the
critical flows manually across iOS and Android, capturing what breaks and
how, than half-finished automation that does not run reliably.

Automation starts in parallel for the flows that have stabilised. Login,
view balance, basic order placement get automated first because they will
also be day-one regression. Two birds. From my experience in
microservices-heavy payments environments, the API layer is where
automation pays off fastest - retry logic, idempotency, error handling on
payment provider calls. If those endpoints are stable enough, that is where
I would start the automation effort, not at the UI.

Device coverage matters more than people admit. A perfectly working app on
a Pixel 8 can crash on a Samsung A14 because of memory or screen ratio.
I would push for a cloud device farm early - Firebase Test Lab and
BrowserStack/BitBar are both options I have used hands-on.

Exploratory testing fills the gaps. Automation only tests what you already
thought of. Two weeks is enough for a focused exploratory pass on the top
flows to catch the weirder edge cases: poor network, app backgrounded
mid-trade, OS-level interruptions like calls and notifications during a
transaction.

## 3. What does QA look like inside a sprint?

QA starts at ticket refinement, not when dev says "ready for test." That is
the single biggest shift between a mid-level and a senior QA function.

At refinement, three amigos: PO, Dev, QA. The PO brings the user need, the
dev brings technical feasibility, QA brings the question "how would I know
this works, and how could it break?" If the acceptance criteria are not
testable, the ticket is not ready.

While dev is building, QA writes test cases off the agreed criteria - happy
path, edge cases, failure modes. Where the flow is stable enough, automation
gets scaffolded. Pairing with dev on the tricky bits is welcome; a short
conversation about a payment edge case or a retry scenario saves hours of
back-and-forth later.

Handover is not over the wall. Dev smoke-tests on their own machine before
the ticket moves to test. If it does not pass on the dev's laptop, it is
not ready for QA. Test execution then runs the cases cross-device, with
evidence captured for anything failing - screenshots, logs, video where
useful.

Defects are where I have strong views. A defect ticket is not thrown over
the wall with "this is broken, fix it." Every defect I raise has a
conversation attached, usually a quick chat with the engineer who owns the
code, captured in the ticket. Discussion points, hypotheses, repro steps
verified together. Defects link back to the flow being tested so
traceability is preserved.

Sign-off comes when test cases pass and the PO has had a look on bigger
tickets. Pulling the PO in for a quick UAT pass is a force multiplier - it
catches "this works but it is not what I asked for" early and builds shared
ownership of quality. UAT is not extra work for QA, it is extra hands.

Regression sits in the pipeline. Smoke on every commit, broader regression
on merges to main, full regression before release. In week one, the
regression that exists is whatever I have automated of the critical flows.
It grows from there.

## 4. What does my ideal regression suite look like?

Tiered, automated, in the pipeline, mercilessly maintained.

Three layers. Smoke runs in under five minutes on every commit and answers
one question: did we break the basic happy path. Full regression runs on
merges to main, around thirty minutes, covering the critical user flows
across both platforms. Deep regression runs nightly or before release and
covers the edge cases and the long-tail device matrix.

Manual regression is a smell. Once a test exists and is stable, it gets
automated. A regression that depends on someone remembering to run it is
not regression, it is hope.

Every production incident becomes a regression test. This is the principle
that turns a regression suite from a static checklist into a living
defence. If something broke in prod, the test that would have caught it
gets written and added. Over time the suite reflects the actual fault
history of the product, which is the only honest measure of where risk
lives.

Maintenance is non-negotiable. A test that flakes once is a bug to
investigate. A test that flakes twice without explanation gets quarantined.
A test quarantined for more than two weeks gets deleted or rewritten.
Twenty flaky tests is worse than no regression suite because it teaches the
team to ignore failures. The trust in the suite is the asset, not the
tests themselves.

## 5. What would keep me up at night?

Almost everything to do with user funds. In order of how much sleep they
cost me:

**Money in, money lost.** A user deposits funds, the app shows "deposit
successful," and the funds never arrive in their account because of a
reconciliation gap between the payment provider and the internal ledger.
Or they arrive twice. This is hard to test because it usually involves
third-party systems that behave differently in production than in test,
and it is the kind of bug that ends companies.

**Duplicate transactions from poor network handling.** Slow connection,
user taps "buy" twice, two requests hit the backend. Without proper
idempotency on the payment-side endpoints, two trades execute. Retry logic
in the client compounds this if it is not paired with idempotency keys on
the server. I have seen teams forget this more than once.

**Session and account confusion.** User A logs in, sees user B's balance
because of a caching bug or a session ID propagation issue. In a trading
app, this is the kind of bug that ends a company before lunch.

**Observability gaps.** App goes live, a user calls support saying their
transaction did not go through, and we cannot reconstruct what happened
because crash analytics is not wired up properly or logs are not joined
across services. This is a QA-adjacent concern but in a two-week-to-launch
scenario it is exactly the thing that gets dropped and becomes the
post-launch nightmare.

**The thing I will not budge on:** no public release until I have
personally verified, end to end, on a real device, with a real funded test
account, that a deposit lands correctly and a withdrawal lands correctly.
Not in staging. In production-equivalent conditions with real money paths.
Everything else is negotiable.
