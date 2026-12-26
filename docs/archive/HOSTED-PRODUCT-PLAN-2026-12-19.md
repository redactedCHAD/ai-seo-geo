> Archived on December 26, 2026. Use the [current plan](../HOSTED-PRODUCT-PLAN.md) and [paid-launch punch list](../PAID-ACQUISITION-LAUNCH.md). Relative links below were adjusted for the archive location.

# SEO GEO GO · Production roadmap

**Updated December 19, 2026 · Delivery roadmap · Live billing remains OFF**

## Revised delivery priorities

Owner direction: the core offer is an actionable, professionally presented report for a marketing-aware small or medium business owner who wants to act without buying a stack of tools or retaining an agency. Public website and third-party evidence must deliver standalone value. GSC/GA4 OAuth is optional enrichment and is no longer a blocker for the public-data offer; connected-Google claims still require positive consent verification.

Finish operational recovery and the ordinary signup → trial → public-data report journey first. Then narrow the report around performance/Lighthouse, AEO/GEO and AI visibility, comparable competitor evidence in SERPs and AI answers, and outreach/backlink research with a practical plan. Preserve source coverage, dates, costs and uncertainty.

Report UI/UX now uses the original sample dashboard's styling and components, with a concise decision layer and expandable evidence. Owner acceptance of this monthly/quarterly review experience comes before further research expansion. Keep the owner-facing summary separate from the deeper implementation handoff.

Business-owner report presentation is implemented: action-first overview, four research areas, optional Google tab, grouped tasks, real public-data charts, and the original detailed playbook. See [business report release](../BUSINESS-REPORT.md). Validate the new experience with the owner before expanding collection.

Last feature addition: optional GSC/GA4 export uploads in CSV **and XLSX**. CSV ingestion already exists; XLSX is not implemented yet. Scope spreadsheet parsing, file/sheet limits, formula handling, schema mapping and original-byte retention before offering XLSX uploads. Do not move the upload work ahead of operational acceptance and report presentation.

[Product](https://seogeogo.com/) · [Workspace](https://seogeogo.com/app/) · [README](../../README.md) · [Deployment guide](../PRODUCTION.md)

The goal is a paid service the owner can operate confidently: reliable twelve-step reports, visible source coverage and costs, private customer history, recoverable failures and understandable billing. The owner control room now exists. Further admin actions and operational hardening remain in this plan.

## Starting point

| Area | Current evidence | Still required |
| --- | --- | --- |
| Domain | seogeogo.com has valid HTTPS; www and old Netlify links redirect; auth callback and account access checked | Include the custom domain in every final acceptance journey |
| Accounts | Separate Supabase project, verified-email auth, profiles and owner RLS | Fresh non-admin signup, recovery and session acceptance by owner |
| Research | Hosted Node pipeline, twelve-step output, pre-call evidence records, coverage accounting and fenced checkpoints | Full failure matrix, measured costs/runtime and owner review of source coverage |
| Reports | One site per dashboard, private downloads, immutable versions and history | Acceptance of partial reports, exports and refresh behavior with a normal account |
| Google | Customer-scoped integration paths and CSV ingestion implemented; return hosts updated | Positive GSC/GA4 consent, property discovery, revoked access and wrong-property tests; Treg still lists both OAuth providers as disabled on December 17 |
| Billing | Dedicated sandbox prices, Checkout, portal, signed events and credit transactions | Final trial/conversion/failure matrix, reminders and explicit approval of live billing |
| Owner access | Service-assigned admin role, private console, support notes and logged verified-cost reconciliation | Intake pause, support credits and MFA for privileged actions |
| Operations | Scheduled stalled-job reconciliation, 30-day guest link expiry and gated physical purge exist | Delivered alerts, restore drill, customer deletion workflow and capacity plan |

The latest public configuration check confirmed the canonical origin, configured auth, enabled runner and Stripe test mode with live billing disabled. The local suite passed 40 tests on December 19. [Customer acceptance](../CUSTOMER-ACCEPTANCE.md) records fresh non-admin signup, email verification, sandbox trial, public-data partial report, downloads, isolation, cancellation and research deletion. [Data operations](../DATA-OPERATIONS.md) records application recovery, browser rendering and a private Google Drive round trip. These are dated engineering checks, not a substitute for owner acceptance of report quality or explicit live-billing approval.

## Delivery order

| Phase | Effort estimate | Dependency | Release gate |
| --- | --- | --- | --- |
| 1 · Owner control room | 3–5 engineering days | Existing owner role and research tables | Owner can inspect health/costs and safely resolve a failed report |
| 2 · Report reliability | 3–5 days | Read-only admin visibility; can overlap Phase 1 | Failure/restart/cost tests pass without duplicate collection |
| 3 · Customer acceptance | 2–4 days | Reliable pipeline; Treg activation for Google | Owner accepts the full non-admin journey |
| 4 · Data operations | 2–4 days | Cost/runtime measurements | Restore, deletion, alerts and deployment rollback verified |
| 5 · Paid launch | 1–2 days plus observation | Phases 1–4 and owner approval | Controlled live fulfillment and reconciliation pass |
| 6 · Growth | Ongoing | Stable launch metrics | Capacity and product expansion justified by usage |

Planning estimate: **11–20 engineering days**, with overlap possible and external activation/review delays excluded. Re-estimate after Phases 1–2. Do not enable billing merely because a calendar date arrives.

## Phase 1 · Owner control room

The first control room is at `/app/admin.html` in the existing cream/yellow/black system. It is separate from the customer's library and single-site dashboard. Start with read-only visibility, then add a small set of logged operational actions.

### Proposed screens

| Screen | What the owner needs to see | Initial controls |
| --- | --- | --- |
| Overview | Queue age, queued/running/stalled jobs, completion/partial/failure rates, today's settled spend and unresolved costs | Pause new guest intake; pause new customer intake independently |
| Jobs | Account, domain, run/version ID, phase, timestamps, heartbeat, lease and source coverage | Inspect redacted events; open the existing report; reconcile a stalled job |
| Costs & providers | Source-level calls, settled/reserved/unknown charges, cost per report, provider failures and latency | Pause an unhealthy source for future plans; show the resulting coverage impact |
| Customers | Profile, account status, sites, subscription state and credit ledger | Add an expiring support credit or suspend future intake, with a required reason |
| Billing | Sandbox/live banner, webhook receipt/processing states, duplicate events, Stripe references and grant reconciliation | Reconcile a verified event; link to Stripe for financial actions |
| Dataset & storage | Job/artifact counts, bytes, observation growth, orphan candidates, retention state and last restore result | Queue an export or deletion request under the approved policy |
| Audit log | Actor, action, target, reason, request key, timestamp and before/after metadata | Search and export redacted operational records |

### Authorization and action design

- Use the existing service-assigned `research_admins` membership. Check a verified session and role on every admin API request. A hidden navigation link is not access control. Do not let email strings or client-supplied roles grant access.
- Require MFA/step-up for privileged changes before public paid launch. Keep role assignment outside self-service UI initially.
- Expose paginated, redacted server responses. Never ship the service-role key, provider credentials, raw auth tokens or an unrestricted database browser.
- Add a proposed `research_admin_events` append-only log and transactional support-credit entries; server-write only. Use reason fields and idempotency keys for mutations.
- Admin views default to metadata. Opening customer-private content requires a support purpose and creates an audit event. Do not add silent customer impersonation in v1.
- Keep report artifacts immutable. Recovery must reconcile or create a new attempt/version; never rewrite an earlier successful snapshot.
- Canceling a job is cooperative: stop before the next external call, retain already incurred charges and evidence, then resolve its credit under the documented policy. Do not promise to reverse a provider charge.
- A retry must show whether it will incur new costs. Reconcile uncertain billed requests before retrying them. No blind replay button.
- The owner keeps the existing unlimited account entitlement. Provider balance, host resource limits, queue concurrency and an emergency global pause still apply. Do not accidentally introduce a customer spend cap on the owner.

Proposed API surface: authenticated `/api/admin/overview`, `/jobs`, `/customers`, `/costs`, `/events`, and explicit POST actions for pause/reconcile/support-credit. Reuse existing queue and credit RPCs where valid; design additional RPCs as atomic operations rather than direct browser table writes.

**Acceptance:** a normal user and an unauthenticated caller cannot access any admin data or action; forged roles fail; all mutations have one audit event and are idempotent. The owner can explain a failed report's source coverage, charges and credit outcome from the console.

## Phase 2 · Report reliability

Make the current pipeline operable before expanding its scope.

1. Build a coverage matrix: each twelve-step section, required inputs, promised provider output, observed success, empty/failure behavior and test evidence. Keep expanded capabilities distinct from the default report.
2. Define sellable per-report page, prompt, competitor and local-grid limits. The current public preview is bounded to 25 HTML pages; larger packages are not implemented promises.
3. Verify atomic credit reservation, one accepted request per idempotency key, lease fencing, heartbeats, stalled-job reconciliation and duplicate dispatch rejection.
4. Exercise provider timeout, 429/402, empty result, parser failure, artifact-upload failure, worker restart and partial completion. Use recorded fixtures where possible; budget any fresh metered acceptance runs explicitly.
5. Define usable completion and refund policy. A source failure must not silently yield a perfect score or consume another credit through an automatic retry.
6. Track reserved, settled and unknown costs separately. Persist provider call IDs and actual charge evidence. Reconcile an uncertain request before any paid replay.
7. Measure p50/p95 duration, queue wait, completion rate, provider cost, generation cost, storage/export volume and contribution margin by plan. Historical sample spend is not hosted delivery cost.

**Acceptance:** repeated submission cannot duplicate a job/charge; restarted work cannot publish with a stale lease; history hashes stay unchanged; missing sources are visible; every terminal job has an explainable credit and cost result.

## Phase 3 · Customer acceptance

Treg staff activation is an external dependency. Keep uploads available and label connection availability honestly until a real customer's consent path succeeds.

- Verify GSC and GA4 consent, exact return hosts, owned property discovery and explicit property selection. Test denied/revoked access, no matching property and a property belonging to another account. Never substitute the operator's Google connection.
- Test normal CSV ingestion, unsupported headers, file-size limits, ownership and unchanged original bytes.
- Use a fresh invited non-admin account for the full journey; the exempt owner account cannot prove trial or quota behavior.

Owner acceptance sequence:

1. Sign up on seogeogo.com, receive verification, sign in, reload, sign out and test recovery.
2. Complete card-required sandbox Checkout. Confirm one seven-day trial credit and visible renewal terms.
3. Submit a public-domain audit, then an authorized Google/CSV audit within agreed test scope.
4. Follow progress to a complete or honestly partial twelve-step dashboard. Inspect actual evidence and all five default engine states.
5. Print/save the styled PDF; download Markdown, HTML and the evidence archive. Validate that exports belong to the same report version.
6. Refresh the same website. Retain the previous dashboard until the new version is ready; confirm the historical version and downloads are unchanged.
7. Check a second account cannot read those reports, uploads, tickets or signed exports.
8. Cancel in the sandbox portal, exercise payment failure/trial expiry and verify entitlement behavior.

**Acceptance:** owner signs off on the ordinary customer flow, exported output and history. Positive Google consent is required to advertise connected-Google availability; otherwise explicitly launch CSV-only scope and revise the promise before selling it.

## Phase 4 · Data operations

- Retain customer report versions until account-owner deletion. Expire guest preview access after 30 days. Review raw payload, upload, operational log and backup retention separately. Define customer deletion timing, backup expiry, legal exceptions and support turnaround. Keep guest physical purge disabled until a backup/restore drill is recorded.
- Keep full compressed originals in private object storage and searchable observations in Postgres. Record schema/source/run versions, content hashes, collection windows and source rights.
- Separate private customer Google/CSV evidence from any reusable dataset. Dataset reuse requires explicit rights/consent and a documented transformation policy; collected data is not automatically licensed for resale or cross-customer use.
- Implement dry-run orphan detection and reviewed cleanup. Define how an approved customer deletion removes raw artifacts and derived data without corrupting other accounts.
- Restore a database backup and a private artifact archive into an isolated environment. Verify hashes and dashboard rendering. Proposed recovery targets: RPO 24 hours, RTO 4 hours; advertise only after a measured drill supports them.
- Alert on old queued jobs, expired heartbeats, repeated provider failures, unresolved costs, budget pressure, webhook failures and backup failures. Redact secrets and private payloads.
- Add deploy/migration rollback procedures, a support inbox route, incident runbook and public privacy/terms/cancellation information aligned with actual operations.

**Acceptance:** the owner receives a test alert, can pause intake, restore a report and handle a support/deletion request. Database and storage usage have explicit thresholds and an upgrade decision before exhaustion.

## Hosting decision

**Keep Netlify + the separate Supabase project for beta.** Use the existing Node research implementation rather than changing platforms during acceptance.

[Netlify Background Functions](https://docs.netlify.com/build/functions/background-functions/) support up to 15 minutes; this worker currently sets a twelve-minute execution deadline. Checkpointing and measured p95 runtime must fit comfortably inside that window.

Move research execution to a **dedicated Node service on a DigitalOcean VM** if audits approach the deadline, need persistent workspaces, or concurrency makes serverless recovery unreliable. Keep the UI/API on Netlify and the queue/artifacts in Supabase. Size the VM from memory/runtime measurements, supervise the process, patch it and verify recovery. Pricing depends on the selected size/region; consult [current Droplet pricing](https://docs.digitalocean.com/products/droplets/details/pricing/) before provisioning. No VM purchase is authorized or performed by this plan.

A [Cloudflare Worker](https://developers.cloudflare.com/workers/platform/limits/) is not a drop-in replacement for this Node/SQLite/process pipeline. Consider a deliberate API-first port later, with durable orchestration and object storage. Keep it outside the paid-launch critical path.

Important implementation distinction: `worker/runner.mjs` is the legacy saved-report renderer. A VPS research service must wrap the current `worker/research.mjs` claim/execution path; merely running `npm run worker` would not move the hosted research pipeline. Exactly one dispatch policy should own work; leases remain the final duplicate-work fence.

## Phase 5 · Paid launch

Approved pricing to test: **Solo $99 / 4 reports**, **Agency $249 / 20**, with **one report over a seven-day trial**, verified email and card required. A full refresh consumes one credit; views/downloads do not. Credits do not roll over. Make final report limits and partial/refund policy visible before Checkout.

Keep `LIVE_BILLING_ENABLED=false` throughout Phases 1–4. Prepare live-mode configuration separately from sandbox credentials and prices; confirm product amounts, webhook signatures, portal return URL and minimum required events. Replayed/out-of-order events must not create duplicate grants. Add trial-ending reminders, cancellation instructions, payment-failure handling and clearly distinguish reserved credits from usable credits.

Before switching on charging, obtain the owner's explicit launch approval. Then use a controlled live purchase with an agreed spending limit, verify paid fulfillment and cancellation, and reconcile its credit ledger and provider costs. Do not use a live charge simply to test UI.

**Acceptance:** completed launch checklist, owner approval, verified live fulfillment and a rollback path that stops new charging/intake without destroying historical reports. Start with a small invited cohort and review cost/error/support metrics daily.

## Phase 6 · Growth

Add agency organizations/roles, scheduled refreshes with explicit credit consent, comparable report diffs, recurring monitoring and deeper Pathworthy integration only after the core service is stable. Introduce larger audits through measured capacity and unit economics. Partition observations or add an analytical warehouse when actual query/volume data justifies it.

## Paid-launch checklist

- [ ] Owner admin console deployed; non-admin access denied; privileged actions logged.
- [ ] All promised default source/step behaviors represented in the coverage matrix.
- [ ] Worker failure, duplicate dispatch, restart and uncertain-charge tests pass.
- [ ] Per-report limits, refund/partial policy and measured margins approved.
- [ ] Owner accepts fresh non-admin signup, trial, report, export and snapshot refresh.
- [ ] Customer GSC/GA4 consent verified, or published scope deliberately reduced to CSV-only.
- [ ] Retention/deletion policy, restore drill, cost/queue alerts and support runbook ready.
- [ ] Trial disclosures, reminders, cancellation and webhook reconciliation verified.
- [ ] Owner explicitly approves live billing; controlled live fulfillment then passes.

Historical milestones remain in [the earlier production plan](HOSTED-PRODUCT-PLAN-before-production-roadmap.md). They are evidence of earlier checks, not an up-to-date release checklist.
