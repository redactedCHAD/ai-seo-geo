# SEO GEO GO · Production and paid-acquisition plan

**Updated December 26, 2026 · Hosted beta · Cold paid acquisition: NO-GO · Live billing: OFF**

The goal is a business-owner product that can acquire, activate and serve ordinary customers reliably. The dashboard and VSL are shipped; the next milestone is a functioning, measurable commercial journey. This plan supersedes the earlier build-first sequence. The [paid-acquisition punch list](PAID-ACQUISITION-LAUNCH.md) is the release source of truth; its unchecked items require acceptance evidence before a paid subscription campaign.

## Product and launch scope

One website, one business context and an actionable report: Performance, AI/local visibility, Competitors, and Authority/outreach. Lead with three evidence-linked actions, expand to supporting research, and offer a styled PDF plus developer/agent Markdown. Keep the detailed twelve-step playbook and immutable history.

Primary initial customer: a marketing-aware small/medium business owner who wants agency-style clarity without retaining an agency or operating a stack of subscriptions. The Agency plan remains a secondary offer; organizations/roles and scheduled reports are later work.

Approved offer to validate: Solo **$99/month for four reports/refreshes**, Agency **$249/month for twenty**, **one report over a seven-day trial**, verified email and card required. These are hypotheses to validate, not proven economics. Keep live billing disabled until explicit owner approval and controlled live fulfillment.

GSC/GA4 are optional enrichment. Public research must stand alone. Positive Google consent is needed before selling connected-Google functionality, but is not a launch gate for an accurately described public-data offer. An operator's MCP connection does not implement customer OAuth. Do not rely on Google's experimental GSC MCP as a production dependency; use the documented API if building direct integration.

Existing CSV behavior is preserved. **CSV/XLSX upload expansion stays last**, after the core product and paid funnel are accepted. No hosting migration, additional providers or agency feature expansion is on the critical path.

## Current state

| Area | Built / dated evidence | What remains |
| --- | --- | --- |
| Presentation | Business-owner view, detailed playbook, public DistroPixel example, PDF/Markdown, narrated VSL deployed | Owner value/quality acceptance and alignment of every ad destination/CTA |
| Accounts | Separate Supabase, verified email, profiles, owner RLS | Current new-view customer acceptance, recovery and public eligibility policy |
| Public eligibility | Invited paid Checkout; active finite F&F trials now admitted to plan/job routes | General public commercial eligibility remains gated; do not toggle billing alone |
| Research | Hosted worker, checkpoints, cost records, coverage and partial reports | Representative limits, observed runtime/costs, acceptance of useful partial/refund outcomes and source rights |
| Customer acceptance | December 19 real signup/email/sandbox trial/partial report/isolation/cancellation/deletion receipt | New-view refresh journey, trial-to-paid/failure matrix and owner acceptance |
| Billing | Sandbox Checkout, portal, signed webhooks and credit transactions | Reminders, brand/legal identity, complete lifecycle acceptance, explicit live rollout |
| Operations | Owner console, reconciliation, research deletion, application restore and manual encrypted Drive round trip | Privileged-action safeguards, prompt delivered alerts, recurring backups/key escrow and account/project recovery procedure |
| Acquisition | Splash, sample and VSL | Meta measurement, attribution, support/policies, a working public funnel and capped media test |

The earlier December 26 read-only checks found primary pages/privacy serving and missing terms/refunds/support routes, with test-mode billing and the live preview disabled. Subsequent implementation added the [temporary no-card F&F trial](FRIENDS-FAMILY-TRIAL.md) and a real new-view signup → verification → one-credit grant → partial report/export acceptance pass. All 25 main invitation places remain available because acceptance used a separate one-person campaign. The report disclosed one failed provider route and unresolved charge; the paid lifecycle and general public release remain open. See the punch list for dated observations and receipts.

## Phases and exit gates

| Phase | Deliverable | Punch-list items | Exit gate |
| --- | --- | --- | --- |
| **1 · Finish the owner offer** | Accept the report/PDF/Markdown, define sellable limits, align owner-focused landing/VSL/sample/trial CTAs, resolve the closed preview presentation | L02, L03, L08 | The advertised deliverable is useful and matches available data/limits; owner signs off |
| **2 · Open the intended customer journey safely** | Review invitation gates and run current normal-account signup, verification, sandbox trial, report, refresh/history, exports, cancellation and isolation | L01, L04, L05 | Fresh ordinary customer receipts, exactly-once credits and no inaccessible promised path |
| **3 · Become operable with real customers** | Publish commercial/support information; verify admin safeguards, cost/intake controls, alerts, recurring private backups, deletion and recovery handling | L06, L09, L10, L11 | Owner can receive/resolve an incident and recover or delete customer research without exposing another account |
| **4 · Measure and validate acquisition** | Consent-aware Meta/product instrumentation, attribution through verification/Checkout, owner cohort feedback, economics and capped test design | L07, L13 | Events reconcile to actual trials/payments and report activation; owner approves test audience, maximum loss and stop rules |
| **5 · Release commercial billing, then the ad pilot** | Explicit live-charge approval, controlled live transaction/fulfillment/cancellation, verified public route and limited campaign launch | L12; recheck L01–L13 | No cold paid traffic until the commercial gates pass; no live billing or ad spend without explicit approval |
| **6 · Improve retention and scale** | Cohort analysis, comparable report changes, scheduled refreshes/roles if justified; final CSV/XLSX expansion | Later backlog | Spend/capacity increases follow observed conversion, retained use and support burden |

Parallel work is possible: offer review, instrumentation planning and operational hardening do not require changing billing settings. Do not promise a completion date until item-level effort and external dependencies are reviewed. The previous 11–20 day estimate described an earlier scope and is not a fresh estimate of remaining work.

## Recommended first acquisition experiment

Meta ad → a focused owner destination → the free saved business sample → verified account → card-required trial → first useful report → action/export → paid conversion. Use the same message and deliverable throughout. Keep sandbox/invitation disclosures while testing; do not show sandbox card instructions to real ad customers.

The live friends-and-family preview is currently closed. Prefer the already-public saved sample for the initial ad journey. A later live lead-generation scan requires its own spend/abuse approval and honest limits; never make the temporary endpoint unlimited to improve conversion.

Start with one owner segment and a few truthful creative angles after the gates are accepted. Decide initial budget, optimization event and stop conditions from available conversion signal and unit economics. Review signup drop-off, report activation, actual paid conversion, delivery cost and support daily. A seven-day trial needs a sufficiently mature cohort before interpreting trial-to-paid conversion. Cheap clicks alone are not success.

## Hosting and data

Keep the existing Netlify UI/API/research background worker plus separate Supabase project for this release. Measure p95 runtime, queue waits, concurrency, storage and provider cost. Review the current platform limits before any capacity purchase. Move execution to a dedicated Node service only if measurements justify it; keep lease fencing and a single dispatch policy. A Cloudflare port or VPS purchase is not authorized by this plan.

Keep originals and customer evidence private. Private Google/upload data is not a cross-customer/resale dataset by default. Preserve source/run versions and commercial-use restrictions. Backup scope is application-level today; recurring backups, key escrow, identity recovery and deletion-aware restores must be established before making recovery promises.

## Links and evidence

- [Fresh blocking punch list and Meta event contract](PAID-ACQUISITION-LAUNCH.md)
- [New business-owner DistroPixel dashboard](https://seogeogo.com/app/report.html?sample=distropixel) · [VSL](https://seogeogo.com/watch/)
- [Customer acceptance receipt](CUSTOMER-ACCEPTANCE.md) · [Recovery/deletion evidence](DATA-OPERATIONS.md)
- [Business report release](BUSINESS-REPORT.md) · [Operations guide](PRODUCTION.md)
- [December 19 plan, preserved as historical context](archive/HOSTED-PRODUCT-PLAN-2026-12-19.md)

Closing a gate requires a dated receipt and reviewer. A public sample, old sandbox success, test count, deployed button or enabled setting cannot alone mark a commercial gate complete. **Live billing remains off; no ads are launched by updating these plans.**
