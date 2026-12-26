# Ordinary-customer acceptance · December 19, 2026

Live charging stayed disabled throughout. Tests used a fresh non-admin account on an owner-controlled Gmail alias, the real Supabase signup/verification delivery, Stripe sandbox Checkout/portal and the hosted public-data worker. Authentication/HTTP checks and browser checks were combined; this is engineering acceptance, not a claim that the owner has approved the report's design.

| Step | Observed result |
| --- | --- |
| Signup and email | Confirmation email delivered to the owner's mailbox; link verified; password sign-in confirmed the email |
| Authorization | Normal account, no admin membership; owner-console API returned 403; anonymous protected APIs returned 401 |
| Trial | Real Stripe test-card Checkout completed; signed webhook established a seven-day trial and exactly one report credit |
| Public research | DistroPixel audit accepted with 23 planned provider calls; GSC/GA4 and unsupplied optional inputs explicitly omitted |
| Budget | Quote $0.116108; reservation ceiling $0.412693; recorded settled provider cost $0.114324; zero unresolved charges |
| Result | Partial report, 94 retained evidence records and 10 findings. SE Ranking linking-domain/anchor routes returned `provider_capacity_unavailable`; those failures remain disclosed |
| Credits/history | One trial credit consumed, none duplicated; completed report appeared in the site's immutable snapshot history |
| Downloads | Authorized HTML report (116,468 bytes), Markdown (183,881 bytes) and compressed evidence archive (2,627,720 bytes) downloaded successfully |
| Browser/PDF | Single-site dashboard rendered at 1440px and 390px with 11 section tabs, export controls and no horizontal overflow. Offline report printed to a 636,517-byte PDF |
| Cross-account access | Another account's report and archive download both returned 404 |
| Portal cancellation | Customer used the sandbox billing portal to schedule cancellation at trial end. Test exposed and fixed the `cancel_at` timestamp case; a real Stripe update event confirmed the corrected stored end date |
| Deletion blockers | Research deletion rejected while the entitlement period remained active |
| Disposable fixture teardown | Only the test subscription was ended immediately through the Stripe test API, with no invoice/proration charge |
| Research deletion | A real request had a 24-hour cancellation window and blocked new intake. Queued cancellation succeeded. A second request's clock was accelerated only for the disposable test account; the scoped worker deleted its research and objects, preserved the profile, and the old report returned 404 |

The first report's downloaded outputs and detailed receipts remain private in `.local/customer-acceptance/`. No password, session token, card credential or customer archive was committed or published. The test account's hosted research was intentionally deleted during acceptance; do not link to it as a public sample. Existing public examples and other customers' reports were preserved.

## Current limitations and launch decisions

- The provider-capacity failures make this a successful **partial-report path** test. Do not call it an all-sources-success run. Availability-aware fallback choices should be quoted before collection; do not silently change a customer's accepted research plan.
- A fresh paid-period conversion, failed-card path and a second metered refresh were not run in this acceptance pass. Existing fixture tests cover credit idempotency, failures and snapshot behavior. Do not represent them as fresh live transactions.
- Supabase application recovery was exercised separately, including an encrypted Google Drive round trip. Managed Auth/project recovery and unattended backup scheduling are separate remaining work; the owner must escrow the recovery key separately.
- OAuth remains externally disabled at Treg and is optional for the revised public-data offer. Do not advertise connected-Google consent as verified.
- Stripe shares an existing merchant account. Checkout's product display is SEO GEO GO, but the portal/legal/merchant identity can still display Pathworthy. Review that identity before any approved live billing rollout; the shared account's global settings were not changed.
- Keep `LIVE_BILLING_ENABLED=false` until the owner explicitly approves live charging after reviewing these findings and the finished report experience.

The local suite passed **40 tests** after the cancellation fix. The business-owner dashboard/public sample subsequently shipped with a recorded 44-test suite; see [the release](BUSINESS-REPORT.md). This December 19 receipt remains historical partial-report engineering acceptance. The current new-view refresh/commercial lifecycle and paid-acquisition gates are in the [December 26 punch list](PAID-ACQUISITION-LAUNCH.md). GSC/GA4 is optional; CSV/XLSX expansion remains the final feature addition.

## Friends-and-family no-card acceptance — December 26, 2026

A fresh non-admin account outside the previous invited-tester normalization was created through the deployed F&F signup UI. The invitation was recovered across the real Supabase verification-email/PKCE return, not by administratively confirming the user. A separate one-person acceptance campaign preserved all 25 main invitation places. The implementation suite passed 47 tests. Private receipts are in `.local/ff-acceptance/`; no session, password or private invitation token is published here.

| Check | Observed result |
| --- | --- |
| Entry | Signup selected automatically; no-card copy visible; invitation fragment removed from address bar |
| Email | Branded confirmation delivered to the owner's mailbox and verified through the real callback |
| Eligibility before claim | Non-admin; not admitted by the old tester list; no Stripe subscription |
| Activation | One seven-day report credit; no card, Checkout, subscription or automatic renewal |
| Duplicate claim | Returned the existing entitlement; credit count remained one |
| Research | Reviewed the current 23-call public-data DistroPixel plan and confirmed through the accessible confirmation UI; GSC/GA4 omitted |
| Quote | Expected $0.101828; gross reservation $0.394843 |
| Delivery | Twelve-step partial report, 94 retained evidence records, nine findings and one stored snapshot |
| Credit enforcement | Credit became zero; a second accepted report request was rejected for no remaining credits |
| Commercial isolation | F&F Checkout request returned 403; no Stripe subscription existed before or after delivery |
| Access isolation | Owner/admin route denied; a different normal account's report and archive requests returned 404 |
| Browser | New business-owner view at 1440px and 390px, three leading actions, no document overflow, real source dialog and PDF button passed |
| Downloads | Styled business HTML 211,998 bytes; Markdown 188,485 bytes; evidence archive 2,635,108 bytes; valid printed PDF 1,207,695 bytes |
| Billing/ads | Live billing remained false; no ads were launched |

This proves the no-card trial-to-report and partial-delivery path, not all provider availability, the commercial paid lifecycle, a second live refresh or owner approval of report value. SQL fixtures separately verify immutable/idempotent queue behavior, expired/capacity/alias/credit guards, daily retry and campaign reservation limits, and deletion/RLS fencing. Actual campaign/entitlement expiry was not accelerated for the main F&F cohort.

### Open provider/cost issue from this run

`dataforseo.google.domain.ranked_keywords` returned HTTP 402 (`provider_error`). Known settled cost was **$0.112199**, but `costsComplete:false` remains because this failed request has no settled actual charge. The matching Treg call audit also reports null observed/charged values. It was not marked free or replayed automatically. Resolve provider availability and obtain authoritative settlement evidence before cost reconciliation; keep L08/L09 open. Other normalized research remains available and the report clearly discloses partial coverage.

The main family campaign has a $25 gross reservation cap, and the separate acceptance campaign has a $1 cap. Partial reports consume the one trial credit; unusable failed-job refunds follow existing queue behavior and bounded retry rules. This is not a newly approved commercial refund policy.
