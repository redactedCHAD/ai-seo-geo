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
