> Historical document preserved December 15, 2026. Use the [current production roadmap](../HOSTED-PRODUCT-PLAN.md) and [deployment guide](../PRODUCTION.md) for current status.

> Invited hosted beta / December 14: see [the current test flow and twelve-step scope](../HOSTED-BETA.md). Stripe remains in test mode; live billing is off. Customer Google OAuth awaits Treg activation. Earlier release gates below are historical.

# SEO GEO GO hosted production plan

Decisions confirmed December 13, 2026: retain the orbit splash; use a separate Supabase project; Solo $99/month with 4 report/refresh credits; Agency $249/month with 20; a 7-day, one-report trial requiring a card and verified email. A full refresh consumes one credit just like a new report. No automatic background refresh that unexpectedly consumes credits.

## Deployment recommendation

Start with **Netlify frontend/functions + separate Supabase Auth/Postgres/private Storage**. Keep the working Node research pipeline behind an authenticated job queue. Use Netlify background execution for bounded, checkpointed work in the beta; move the same Node worker to a 2 GB DigitalOcean Droplet when concurrency or long-running audits justify it. A plain Cloudflare Worker is not a drop-in home for the present CLI + native SQLite pipeline.

| Option | Current evidence | Fit |
| --- | --- | --- |
| Netlify | [Background Functions](https://docs.netlify.com/build/functions/background-functions/) support up to 15 minutes on credit-based plans including Free; retry behavior requires idempotency. [Usage is metered](https://docs.netlify.com/build/functions/usage-and-billing/). | Existing deployment and Node ecosystem; easiest beta route. Split or checkpoint work before the wall limit. Verify the team's plan availability. |
| Cloudflare | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) include 10 ms free CPU per request; [Workflows](https://developers.cloudflare.com/workflows/reference/limits/) provide durable steps and long network waits, with separate [billing](https://developers.cloudflare.com/workflows/reference/pricing/). | Attractive later API-first architecture, but needs a deliberate port away from child-process CLI/native SQLite and external durable raw-data storage. Free CPU is tight for parsing/report generation. |
| DigitalOcean | [Basic Droplets](https://www.digitalocean.com/pricing/droplets): 1 GB $6/month, 2 GB $12/month, before backups/extras. | Straightforward Node/CLI compatibility and predictable always-on execution; adds OS patching, process supervision and backup work. Recommend 2 GB for an early shared worker rather than the smallest plan. |
| Supabase | [Free](https://supabase.com/pricing): 500 MB DB / 1 GB Storage, pauses after inactivity; Pro from $25/month with larger allowances and backups. | Strong fit for identity, ownership rules, metadata and job coordination. Raw HTML/AI payloads belong in private object storage, not unbounded hot database rows. |

A custom domain is **not a prerequisite**. Use `seogeogo.netlify.app` for the beta, exact auth return URLs and Stripe redirect URLs. Add the .com later, then update Supabase's site/redirect allowlist, Stripe return URLs, CORS/origin rules, canonical URLs and email links. Leave the Netlify hostname redirecting to the new domain once verified.

## Product contract and pricing

| Offer | Price | Credits | Trial |
| --- | --- | --- | --- |
| Solo | $99/month | 4 full reports or refreshes per billing period | 1 report over 7 days, once per customer |
| Agency | $249/month | 20 full reports or refreshes per billing period | Same single trial allowance |

The approved per-credit prices are $24.75 and $12.45. Agency is about 50% lower per credit, so page/prompt/competitor limits must be explicit before selling. Start with identical per-report research limits across paid plans and test the unit economics at those limits. The present local tool supports 25 pages, not an unimplemented 250/500-page promise. Final hosted page, prompt and peer allowances are a launch gate.

- Views, report downloads and historical results do not consume credits.
- Credits reset at the paid billing-period boundary; no rollover in the first version.
- Reserve a credit atomically when a valid job is accepted. Settle on usable completion; release on terminal system failure. Clearly define partial completion and retry policy before launch.
- A refresh creates a new immutable version tied to the same site, retaining its prior report and sources.
- The trial starts only after verified email and successful card-collecting Stripe Checkout. One report total during the trial, not one per day or one per plan. A customer cannot restart a trial by canceling or changing plans.
- Before starting the trial, show the selected recurring amount, trial end date and cancellation path. Send a trial-ending reminder. Stripe handles card data; the app never stores PAN/CVC.
- Implement trials using [Stripe subscription trials](https://docs.stripe.com/billing/subscriptions/trials), card collection `always`, and cancel if a required payment method is missing. Stripe webhook state, not the success-page query string, grants access.

The historical $0.7984 sample research spend is not the unit cost of delivering a hosted report. Measure provider charges, failed calls, model synthesis, crawl resources, storage, support and payment fees. Track actual cost per successful report and per account. Avoid launching an unlimited archive or unrestricted crawl promise under these fixed prices.

## Phased implementation and acceptance

### 1. Reliable operator research engine

Finish the real URL / CSV / connected-Google run, durable local evidence, report generation, restart persistence, unknown-cost handling and failure visibility. Verify the existing seven tests plus live end-to-end behavior. Test URL redirects, robots rules, timeouts and rejected private destinations. Keep original saved dashboards intact.

### 2. Separate hosted project and account UI

Create the separate Supabase project. Apply product migrations and RLS. Configure SMTP and exact Netlify auth redirects. Build signup, email verification, sign-in, recovery, sign-out, profile update and workspace ownership. Test user A cannot list/read/download user B's sites, jobs, responses or artifacts. Server role keys never enter frontend bundles. Public Google connection flow must use customer-scoped OAuth/Treg end-user connections, not the operator's team accounts.

### 3. Report library and dashboards

Create sites, audit requests, run versions, report artifacts, uploads and normalized observation tables. Show queued/running/partial/failed/complete states, collection windows, source coverage and usage remaining. Provide report/PDF, Markdown and evidence downloads through short-lived, ownership-checked URLs. Compare a refresh with its own prior version using compatible dimensions and date windows. Store raw originals privately and keep stable evidence IDs.

### 4. Stripe subscriptions, trial and entitlements

Use SEO GEO GO-specific products/prices and a dedicated webhook endpoint, even if the Stripe account is shared. Keep test and live credentials/prices distinct. Require a verified user session before Checkout; set owner and product metadata server-side. Verify webhook signatures from the exact raw body; persist event IDs and process replay/out-of-order events safely. Create one trial grant on confirmed trial activation, and 4/20 paid grants only from verified paid billing events. A duplicate event must not create duplicate credits. Handle cancellation, payment failure, customer portal, plan changes and unused reservations. Test trial expiry, conversion, abandoned Checkout and duplicate requests.

### 5. Durable hosted execution

Keep API ingress short. Authenticate, validate the URL and Google source mapping, check entitlement, reserve credit and enqueue in a single database transaction. Worker claims need leases/fencing. Write each external request before sending it; save its call ID, response and charge before advancing. Never automatically repeat an uncertain billed call after a timeout: reconcile with Treg's call history or require a deliberate retry. Checkpoint each stage and publish artifacts only after a fenced manifest commit. Netlify retries must not double-run research or consume another credit. Use a server-side Treg credential and explicit spend limits. Add per-user concurrency, per-account spend ceilings and queue backpressure.

### 6. Dataset growth and operations

Separate account-private evidence from reusable datasets. Keep run/source/provider/schema versions, content hashes, request dimensions, response status, collection time and licensing/consent metadata. Add indexes and partitioning as measured row counts justify them. Use compressed object storage for full payloads and retain searchable metrics in Postgres. Define export/deletion/retention, quota and backup/restore behavior before collecting paying customers' private Google data. Test restoration from both a database backup and raw archive. Add job health, queue-age, failure and cost alerts with secret/PII redaction.

## Release gates

- Dedicated Supabase project, migrations, RLS and private Storage verified.
- Real signup/verification email delivered and auth redirect works on Netlify.
- Cross-user isolation and signed download expiry tests pass.
- Stripe test Checkout, one-time trial grant, paid renewal, cancellation and webhook replay tests pass.
- At least one customer-scoped live research job completes through the hosted queue after a worker restart.
- Credits and charges reconcile after failures and retries.
- Scope/limits, trial renewal disclosure, privacy, retention and cancellation behavior are visible before signup.
- Test-mode beta is labeled. Live charging stays disabled until live Stripe settings and end-to-end fulfillment are verified.

## Current status

The splash is deployed with the new identity and preserved orbit. The local operator tool completed a real 5-page SEO Littleton run with connected GSC/GA4, Moz/Serpstat and three AI engines; 2,075 metric observations and all source payloads were retained. A complete private archive sync to the dedicated Supabase project and a consistent SQLite backup were verified.

The separate project is SEO GEO GO (`ildcowjsdbjadezhczmi`, us-west-2). Account/profile/library UI, owner RLS, credit transactions, sandbox Stripe prices, a dedicated webhook, and Resend SMTP from `seogeogo@seolittleton.com` are configured. Claims, lease fencing, checkpoints and stalled-job credit returns are implemented. Actual hosted execution, sign-in delivery, subscription fulfillment and customer-scoped Google OAuth must pass end-to-end checks before public billing is enabled. The original saved 12-step examples have broader coverage than the new bounded collector; do not sell the collector as full parity yet.


## Verified beta milestone — December 13, 2026

- Dedicated project created, migrations through `202612130007` applied, private buckets and owner RLS tested.
- Resend sending-only key restricted to seolittleton.com; branded Supabase confirmation/sign-in/recovery templates configured. A real sign-in email arrived in the owner inbox and its link opened the account library; session persistence survived reload.
- Actual operator audit: 5 pages, 6 findings, 2,075 normalized metric observations. Full raw archive synced; observations also indexed in Postgres and ownership preserved on repeat sync. Exact response bytes are included as base64 alongside decoded text.
- The owner library contains the real audit, interactive findings/pages/research/source tabs, a working styled PDF print preview, Markdown, offline HTML and the complete private archive. Imported reports do not fabricate a subscription or consume a trial credit.
- Netlify background execution completed a fresh 5-page audit. A missing bundled logo was found and fixed; its failed predecessor retained the checkpoint and received a credit refund. Duplicate claims do not rerun completed work.
- Real Stripe sandbox subscription with a saved test card granted exactly one trial credit. Replayed webhook did not add another; cancellation synchronized and a canceled account could not enqueue work. Dedicated $99/$249 prices, webhook and cancellation/payment-method portal exist.
- Hosted CSV ingestion is limited to 2 MB per file and 10 uploads per account/day, preserves originals privately, validates GSC/GA4 headers, and checks ownership and SHA-256 before the worker imports rows.
- Ten automated tests pass. Live API checks verified account access, cross-owner 404s, report data, signed download and webhook replay. npm audit reported zero vulnerabilities.

### Still required before a paid public launch

1. Complete and verify hosted metered Treg execution with a dedicated scoped server identity, per-run cost limits and all promised 12-step adapters. The present hosted ingress is a bounded HTML/CSV collector; it must not be sold as full 23-source parity.
2. Configure and verify customer-scoped GSC/GA4 Managed Auth. Operator team connections remain local-only.
3. Exercise Stripe Checkout itself, paid renewal/conversion, failed payment recovery, trial-ending reminders and the live-mode rollout. Public checkout and customer job submission remain disabled; only internal authenticated dispatch has been enabled for worker QA.
4. Finalize audit limits, retention/deletion, archive quotas, restore drills and operational alerts. The .com can follow without blocking the current Netlify account preview.


## December 14 follow-up verification

The deployed CSV upload API and authenticated enqueue handler were exercised with isolated QA accounts. Both UTF-8/BOM originals survived a Netlify job byte for byte, imported GSC/GA4 values matched their fixtures, and every derived metric was indexed with the correct private owner. No paid Treg call was needed for these tests.

A real Stripe sandbox paid invoice granted four Solo credits exactly once on replay. Checkout Session creation, card collection, seven-day trial disclosure, reuse of an existing session, blocking a conflicting plan and canceling unfinished checkout also passed. The current Stripe API removed the old create-session `payment_method_types` argument; the app uses `allowed_payment_method_types` and pins `2026-11-18.endive`. See the [Stripe migration notice](https://docs.stripe.com/changelog/endive/2026-09-30/remove-payment-method-types-checkout-sessions). These API/sandbox checks do not assert that a live card-funded purchase has completed through the browser.

The account session persisted across reopening the browser. The private dashboard was checked at 390 px with no horizontal overflow. The follow-up polish makes its three metrics and export controls more compact on mobile.
