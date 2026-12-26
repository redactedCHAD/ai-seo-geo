# Invited hosted beta — historical setup and acceptance notes

**Launch-status update December 26:** this document contains earlier setup/test notes, not a current go-live checklist. Use the [revised plan](HOSTED-PRODUCT-PLAN.md) and [paid-acquisition punch list](PAID-ACQUISITION-LAUNCH.md). GSC/GA4 is optional; positive consent is required only before offering connected-Google functionality. Cold paid traffic and live billing remain unapproved.

Test at [seogeogo.com/app/](https://seogeogo.com/app/). The [splash](https://seogeogo.com/) also has a temporary domain-only public-data preview. This release uses the separate SEO GEO GO Supabase project, private reports and **Stripe test mode**. `LIVE_BILLING_ENABLED=false`; do not add a live Stripe key or enable live billing before the owner completes the signup-to-report acceptance test.

The existing verified owner account is service-assigned as a super-user: no subscription, credit allowance or user spend cap is required. It uses a separate unlimited Treg server caller. Use a fresh invited Gmail plus-alias to test the normal card-required trial rather than the exempt owner account.

## Current dashboard and snapshot behavior

`/app/report.html?site=<owned-site-id>` is the single-site dashboard. It reuses the public reference's `dashboard/styles.css` and `dashboard/product-theme.css`, horizontal twelve-step rail, six-metric ledger, editorial panels, metric tooltips and expandable five-engine matrix. The account report library is separate; there is no multiple-domain selector in the customer dashboard.

Every new audit/refresh creates a distinct job, source set and immutable artifacts. The site's current view resolves to its latest completed or partial report. While a refresh collects, the last completed version remains visible. The report-version control opens a historical snapshot and its original downloads; choosing Latest returns to the current view. A new job does not modify earlier source bytes, report data, artifact paths or hashes.

## Temporary friends & family preview

The domain field and Get Report button need no card or account. Public HTML supplies business context; a bounded classifier extracts short service/topic phrases. A location is used only when found verbatim in that evidence. Actual SERPs supply comparison candidates; an AI-cited domain may supply published-contact research. These are candidates for human review, not verified service/geographic matches.

The preview excludes GSC, GA4 and private uploads even if a caller sends those fields. Its isolated service principal owns guest jobs, and an unguessable ticket authorizes only its associated report, responses and exports. The page stores the ticket per browser session; Copy report link deliberately includes it for sharing. It never grants access to account reports.

Creation is currently enabled through `2026-12-21T23:59:59Z`, controlled by `GUEST_PREVIEW_ENABLED` / `GUEST_PREVIEW_UNTIL`. Existing tickets expire seven days after creation. Current guest safeguards are three requests per hashed network/day, six total previews/day, two concurrent preview jobs and a $2 daily allowance using known settled costs plus active/unknown reservations. Each preview reserves $0.75; the capped guest Treg caller remains separate from the owner caller. Raw IP addresses are not stored.

`seogeogo.com` is the canonical HTTPS origin. DNS, certificate, auth redirects, APP_ORIGIN, Treg return hosts and Stripe sandbox callbacks were cut over on December 15. QA magic-link callback/private account access passed. Positive customer Google consent and the owner’s complete ordinary-user acceptance remain separate gates. See [the production roadmap](HOSTED-PRODUCT-PLAN.md).

## Test the customer journey

1. Create an account, verify its email and sign in. Invited beta access includes the owner's Gmail address and its plus aliases, allowing a fresh signup without changing the existing account.
2. Choose Solo ($99 / 4 monthly reports) or Agency ($249 / 20). These are sandbox prices during testing. Use Stripe test card `4242 4242 4242 4242`, a future expiry and any three-digit CVC. The seven-day trial requires a saved test card and verified email, and grants one report through a signed webhook.
3. Start an audit. Enter the website, brand, service/topic keywords and optional buyer questions, peers and service area. Select only the Google properties that belong to that website, or upload one UTF-8 CSV per source (2 MB each).
4. Review the sealed, five-minute research plan. It discloses actual provider routes, research estimates, conservative reservations and missing inputs. Review makes no metered research calls and consumes no report credit. Explicitly start to reserve one credit and enqueue the report.
5. Watch collection progress and open the complete twelve-step dashboard. Review findings, sortable/filterable tables, actual engine answers, chart metrics and retained source responses. Download the Markdown handoff or offline HTML; use Report / PDF to open the styled report and Save as PDF.
6. Reload and revisit the report library. Prior report versions remain private. Cancel the sandbox subscription through the dedicated billing portal when finished.

## Twelve customer-facing sections

1. Search performance and attribution: property totals, dated trends, query samples, channels and identifiable AI referrals.
2. Indexation and site health: bounded HTML findings, mobile/desktop Lighthouse lab evidence, sitemaps and up to three Google index inspections when connected.
3. Keyword demand and competitor gaps: selected keyword demand, related ideas, own/peer ranking samples and live US search results.
4. Authority and backlink opportunities: Moz benchmarks, backlink summaries, domains, anchors and competitor intersection.
5. AI answers and local visibility: ChatGPT, Gemini, Google AI Mode, Perplexity and Claude samples; optional local pack, two review samples and an explicit 3×3 grid.
6. Evidence-backed content brief: business context, observed queries/peers, proposed sections and evidence-grounded priorities.
7. Draft outline and fact checks: optional AI-assisted working copy with human review and `[NEED]` for unverified business facts.
8. Content decay and refresh priorities: consecutive 90-day Google windows, query/page overlap candidates and conservative investigation guidance.
9. Internal links and Pathworthy handoff: observed link map and separate Pathworthy entry point. A completed JEV link allocation is not implied.
10. Distribution and advertising: bounded advertiser-library evidence, with matching ambiguity disclosed.
11. Community and video research: public discussion/search and video candidates. No posting occurs.
12. Outreach shortlist and developer handoff: published contacts for explicitly supplied domains and implementation guidance. No outreach is sent.

All sections remain available even when an input or provider is missing. Missing/failed values remain unknown rather than turning into zero scores. US/English, 25 HTML pages, up to five keywords, three buyer questions, three peers and two outreach domains are the current hosted bounds. One answer per selected question/engine is a sample, not market-wide share of voice. Grid collection requires an explicit Google Place ID and center coordinates.

## Customer-scoped Google access

Each Google request carries the authenticated account's `X-Treg-End-User` identity; public research is tagged with internal customer/run IDs. There is no fallback to the operator's Google accounts. GSC property coverage is checked against the submitted website; GA4 mapping requires explicit owner confirmation. No OAuth tokens are exposed to the browser or stored in report files.

**External gate:** Treg Managed Auth is still disabled for this team. Activation request #14417 was received by Treg; customer GSC/GA4 consent cannot yet complete. The UI displays this state and retains CSV uploads as an alternative. Positive OAuth acceptance remains unverified until activation. Google Business Profile has a separate approval requirement.

## Evidence and dataset retention

Workers write private SQLite first, then checkpoint to private Supabase Storage. Original collected response bytes, CSV bytes/rows, source hashes, request metadata, provider call IDs, errors, costs, findings and immutable exports are retained. `research_evidence` indexes individual responses for the dashboard; `research_observations` indexes numeric metrics. Table summaries and source excerpts are bounded for display; full collected bytes remain in the private archive. The product does not claim to collect every record held by each provider.

Optional model drafting uses public research and supplied business context. It excludes private GSC/GA4 reports and uploaded CSVs. Source content is treated as untrusted data. Findings and drafts require review before implementation.

## Operations and safeguards

- Netlify frontend/functions and background worker; separate Supabase Auth/Postgres/private Storage.
- Invited accounts only: `RESEARCH_BETA_EMAILS`. All API keys remain server-side; none belong in browser bundles. The Netlify free account uses its supported shared server environment scopes.
- `HOSTED_RESEARCH_ENABLED` gates plan/job creation; `APP_BILLING_ENABLED` gates sandbox Checkout; `LIVE_BILLING_ENABLED` independently blocks live Checkout.
- Whole-plan reservation checked against `RESEARCH_MAX_SPEND_USD` (default $1), plus endpoint ceilings and a dedicated, capped Treg caller. Treg currently requires an all-tools ACL to reach unregistered catalog providers; the product transport independently allows only its exact research routes and GET/POST, and local execution is disabled. Reservations are not a universal provider invoice hard cap; provider-reported/unknown costs remain explicit.
- Ownership RLS, idempotent enqueue, one trial grant, signed/deduplicated Stripe events, fenced claims and heartbeat/checkpoint separation.
- Scheduled dispatch recovers undelivered queued jobs. Expired/stalled jobs retain their evidence and refund the credit. Uncertain provider calls are never automatically replayed.
- Before live launch: complete the owner's fresh signup/email/sandbox Checkout/report test, verify positive Google consent and mapping, finish trial-ending reminders, operational monitoring, retention/deletion controls and release policy review.

The public saved examples remain unchanged and retain their actual collection dates. The separately documented expanded AI route catalog is not an assertion that every optional capability runs in this bounded twelve-step audit.

## Verified in this release

- Twenty automated tests pass, including original example parity, private output boundaries, owner RLS, signed webhook rejection, trial credits/refunds, admin exemption, guest limits/tickets, transport endpoint restrictions, interrupted-answer handling and drafting request/privacy bounds.
- Real Netlify execution collected 25 HTML pages and the core public research. Targeted operator verification reused successful response bytes and corrected only failed/incomplete requests, preserving the earlier report version and consuming no customer trial credit.
- The final retained report has all twelve sections, five complete engine answers with sources, desktop/mobile Lighthouse, three evidence-linked draft priorities, 107 evidence records and 245 indexed observations. Known cumulative research charges were $0.217684, including the retained interrupted attempt; this is a single verification run's provider usage, not a hosted price or future-run quote.
- The related-keyword query returned Serpstat `Data not found`. That source remains marked failed/missing; the report is partial. Advertiser matching returned no active match and its warning is retained. Missing Google/geo inputs remain disclosed.
- Deployed test-mode Checkout verified required card collection, seven-day disclosure, session reuse and cancellation of unfinished Checkout. Earlier sandbox trial/cancellation and paid-invoice replay checks verified one trial credit / four Solo credits exactly once. The owner must still complete their own browser signup-to-report acceptance test; live billing remains off.
- PDF-ready HTML, complete Markdown and original evidence archives are private downloads; the exact raw bytes and normalized observations are retained in SQLite and the separate Supabase project.
- A real domain-only DistroPixel preview produced 25 pages, twelve sections and 286 indexed observations. Invalid-ticket/source-isolation checks passed, injected Google/upload inputs were excluded, and HTML, Markdown and archive downloads returned the actual stored files. Two long-phrase keyword queries returned no data and remained disclosed; automatic extraction now requests/splits shorter atomic phrases.
- Deployed API checks verified the exact owner super-user assignment without an active subscription, public preview availability, history access, cross-owner rejection, unchanged prior-snapshot hashes, and live billing disabled. Desktop/390 px visual checks verified the reference-style single-site dashboard, real answer expansion and historical version selection.
