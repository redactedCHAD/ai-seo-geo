> Historical document preserved December 15, 2026. Use the [current production roadmap](../HOSTED-PRODUCT-PLAN.md) and [deployment guide](../PRODUCTION.md) for current status.

> Invited hosted beta / December 14: see [the current test flow and twelve-step scope](../HOSTED-BETA.md). Stripe remains in test mode; live billing is off. Customer Google OAuth awaits Treg activation. Earlier release gates below are historical.

# Current hosted build

The December 13 implementation is documented in [HOSTED-PRODUCT-PLAN.md](../HOSTED-PRODUCT-PLAN.md) and [TOOL.md](../TOOL.md). A separate SEO GEO GO Supabase project, verified sign-in email, private account/report UI, normalized observations, sandbox billing and Netlify background collection now exist. Public paid collection remains gated. The sections below retain the earlier saved-report scaffold details; migration-applied and account-availability statements there describe that earlier release.

# SEO GEO GO production setup

Current splash update, December 13, 2026: the provider orbit is retained. Outcome-led copy explains the research model before technical details. The complete playbook and source/cost ledger start collapsed; source selection opens the playbook. The build renders the existing 23-entry ledger safely, omitting the irrelevant remaining-credit line. Optional API routes use nested disclosures.

The dated comparison uses selected Semrush SEO ($139/month) and Ahrefs Lite ($129/month) plans from their official pricing pages. It does not claim identical functionality, cheapest available plans, or those vendors as integrations. Do not infer hosted pricing from historical metered spend. The new identity is Signal Arrow with a bold spell-out; older globe-brand references below are historical.

## Shipped product surfaces

A separate Netlify splash, the original complete interactive dashboard for both saved properties, two styled report dossiers, downloadable Markdown/CSV and standalone offline HTML dashboards. The cream, yellow and black visual system follows Pathworthy, with a separate wordmark with a globe only for the final O in GO. Provider-logo tooltips explain the role of every core connector. The source guide documents the ten core research areas and all 21 expanded AI capabilities supplied for this product.

The original dashboard renderer and all eleven tab groups remain in place: overview; baseline; technical; keywords/SERPs; authority/backlinks; five-engine AI/local; brief/draft; refresh; links; outreach/community; and sources. Property selection, query/keyword search and filters, sorting, chart metrics/tooltips, AI answer expansion, local checklists and copy-pitch actions remain available. The two reports use all saved Markdown/CSV inputs rather than a shortened mock dashboard.

## Local installation and verification

Node 22+ is required. Run `npm ci`, `npm run doctor`, `npm run build`, `npm test`, and `npm run dev`. The app runs at http://127.0.0.1:4173. The doctor checks the actual Treg CLI and authenticated balance-read access without printing tokens or account financial details. Rebuilding uses saved data and incurs no research charges.

The supplied collector scripts used absolute paths from a different computer. They now resolve the checkout or `AUDIT_WORKSPACE`. `TREG_CLI` can point to an explicit executable. `AUDIT_SITE` scopes a refresh to one of the two existing configured properties. The original builders remain available; `build-exports.mjs` no longer overwrites the product README with stale documentation.

## Fresh Treg research

`treg login` uses the operator's existing Treg team and authorized connected Google accounts. A connected MCP session and a CLI session are different integrations. Verify `treg catalog get` prices, your active team and property access before refreshing. No provider credentials belong in browser JavaScript.

Set `INTEL_ALLOW_METERED_REFRESH=true`, then run `npm run refresh -- --site seolittleton --confirm-metered` (or `distropixel`). This runs the original four collector stages and rebuilds reports. The core source manifest is the existing `reports/DATA-SOURCES.md`; its $0.7984 is the historical two-site sample cost, not a fresh-run quote, retail price or hard cap. A whole-run enforced spend budget is not implemented. Keep fresh collection operator-only until it is.

The initial collector configuration still targets these two explicit properties and their research questions, competitors and connected Google properties. New customer sites need their own validated configuration and account-scoped OAuth access. Do not accept an arbitrary customer domain and apply the operator's Google session to it. Collectors include direct HTTP fetches and have not been approved as an unrestricted public crawl service.

## Expanded AI search coverage

The expanded source guide reproduces all requested capability groups, including full/lite variants, queued scrapes, shopping/ads, AI keyword volume, mention comparisons/history/deltas, new/lost mentions, brands/categories and cited domains/pages. These are a documented extension configuration; the original collectors and saved reports do not yet implement every extended route. Do not present missing expanded results as zero mentions.

The Treg catalog was checked December 12, 2026. Brave AI Mode, ChatGPT shopping, AI keyword volume and mention analytics routes were available. The listed Doubao route is deprecated, unpriced and provider-key-only; it is not enabled by default. Six named AI systems in expanded coverage are distinct from the saved five-engine sample (which also includes Google AI Mode). An API response and a web-interface scrape are different evidence types.

## Backend scaffold

The chosen stack matches Pathworthy: Supabase Auth/Postgres/private Storage, Netlify Functions and a separate Node worker. `supabase/migrations/202612120001_intel_jobs.sql` creates separate `intel_jobs` and `intel_artifacts` tables, an `intel-outputs` private bucket, ownership RLS, idempotent rate-limited enqueue, leased claims and fenced atomic artifact publication. It does not change Pathworthy tables or entitlements. The migration is included and tested locally; it has not been applied to a hosted database in this release.

`POST /api/intel/jobs` verifies a confirmed Supabase identity, checks the exact origin and invited email, accepts only the two configured property keys, then queues a **saved-report render**. It is disabled by `INTEL_RUNNER_ENABLED=false`. No public endpoint runs a crawler or Treg process. `POST /api/intel/download` rechecks ownership and completed state before issuing a 60-second attachment URL.

The worker runs with `INTEL_WORKER_ENABLED=true` and server Supabase variables in an ignored `.env`. It renders isolated job files, uploads three private files and commits the manifest through the lease fence. Saved report rendering requires no provider tokens; those variables are removed from child build processes. Jobs do not regenerate paid research. This scaffold is a base for a private account library, not an implemented public signup/billing application.

## Next production gates

1. Choose a separate Supabase project or explicitly apply the isolated product migration to the existing project. Configure server environment and invited users. Add the account UI, session handling and property connection flow.
2. Parameterize site-specific inputs and implement customer-scoped Google OAuth/Treg access. Define a request manifest and enforce whole-run spend before hosted metered collection. Build and validate expanded adapters with explicit feature-level availability states.
3. Deploy an always-on worker, with model/provider timeouts, health checks, recovery monitoring, output retention, deletion and storage cleanup. Current prototype retries leases; orphan uploads need cleanup.
4. Decide hosted pricing, then add Stripe products/Checkout/webhooks and an account entitlement design. No pricing or payment collection is invented by this splash.
5. Verify live auth, per-account RLS, paid/no-paid behavior, download expiry and backup/restore before enabling public private-report jobs. Update privacy terms for actual hosted operations.

## Deployment

The splash includes a eleven-source orbit and linked twelve-step playbook, with role tooltips, multi-step highlighting, a sticky source navigator, grid/pause controls, drag momentum and reduced-motion handling. `site/playbook.js` owns the source-to-step mapping. The orbit is progressive UI around ordinary hash links; it makes no API calls. Step 9 links out to Pathworthy, while the original saved link-map tab is preserved. A live Pathworthy job handoff remains a separate production task.

Netlify project: `seogeogo`, site ID `ac65e2d4-4275-4892-b3bc-95d3c071d383`. Build with `npm run build` and deploy only `publish/` plus `backend/functions`. The allowlisted build never publishes raw `data/`, `.env`, worker workspaces, `.git` or node_modules. The public dashboard intentionally includes the saved sample evidence already provided for the two published examples. It has no visitor OAuth access.

Netlify Forms captures `seo-geo-go-waitlist` submissions. Verify the deployed form registration and actual delivery separately; this release does not send an unsolicited test message or claim inbox delivery.
