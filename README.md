<p align="center"><img src="site/readme-banner.svg" width="1100" alt="SEO GEO GO — Big insights. Smaller stack."></p>

<p align="center">
  <a href="https://seogeogo.netlify.app/"><strong>Try a website ↗</strong></a> ·
  <a href="https://seogeogo.netlify.app/app/">Your workspace</a> ·
  <a href="https://seogeogo.netlify.app/dashboard/?site=seolittleton">Explore a saved audit</a> ·
  <a href="docs/HOSTED-BETA.md">Beta guide</a>
</p>

# SEO GEO GO

**All the data. One subscription.** Search, AI-answer and local research—organized into a twelve-step dashboard for one website.

SEO GEO GO combines targeted provider data, website evidence and reviewable recommendations so you can see what deserves attention and hand the work to your marketer, developer, Codex or Claude Code. You do not need a separate dashboard subscription for every provider the workflow queries.

> **Current release · December 14, 2026**
> Hosted beta on Netlify. Temporary friends & family reports are available from the splash. Accounts, private reports, snapshots and Stripe sandbox trials are built. **Live billing is off.** Customer GSC/GA4 OAuth awaits Treg activation; uploads remain available in account audits. `seogeogo.com` is registered; DNS/domain cutover is still pending.

## Try it

| Experience | What you get |
| --- | --- |
| **[Domain → Get Report](https://seogeogo.netlify.app/)** | A fresh twelve-step public-data dashboard. No card or signup during the temporary preview. GSC, GA4 and private uploads are excluded. |
| **[Your workspace](https://seogeogo.netlify.app/app/)** | Verified-email account, profile, audit configuration, report library and private downloads. Invited beta; sandbox billing only. |
| **[SEO Littleton example](https://seogeogo.netlify.app/dashboard/?site=seolittleton)** | Complete saved audit and source evidence from December 12, 2026. |
| **[DistroPixel example](https://seogeogo.netlify.app/dashboard/?site=distropixel)** | The same complete dashboard experience for a different business and search footprint. |

Temporary previews run through December 21, 2026 unless extended or disabled. They currently allow up to 25 HTML pages, three requests per network per day, six reports per day across the preview, and a separate bounded research allowance. Availability and source coverage vary; missing results stay visible.

## The product

The splash is written for solo SEOs, digital marketers and small agencies: an orbit-led URL entry, two audience use cases, three steps, real report evidence, handoffs and pricing. The full playbook, AI capabilities, subscription comparisons and endpoint/cost details are expandable.

- **One site per dashboard.** The customer dashboard uses the reference dashboard’s cream/yellow/black design, horizontal step rail, six-metric strip, evidence panels and expandable five-engine answer matrix. Your report library is a separate page.
- **A plan backed by sources.** Inspect actual requests and retained responses, collection dates, provider call IDs and the evidence behind findings. Unknown values are not converted into zero scores.
- **History that stays intact.** Every refresh creates a new immutable report and artifact set. The current site view changes to the latest completed audit; the version selector opens older snapshots without changing them.
- **Useful handoffs.** Print/save the styled PDF, download the complete Markdown dossier, keep an offline HTML report, or export the original evidence archive. Copy briefs and draft sections directly from the dashboard.
- **Private account evidence.** Select your own matching Google properties or upload GSC/GA4 CSV exports. Customer Google requests never fall back to the operator’s accounts.
- **A growing research dataset.** Exact collected response bytes, CSV bytes/rows, metrics, findings and report versions are retained locally and in the separate Supabase project.
- **Purposeful interactions.** Fourteen shared patterns: review-and-hold actions, switches, popovers, dropdowns, meters, credit rings, real-data activity charts, segmented views, status tags, reading progress, filter grids and honest loading/copy feedback. [Interaction guide](docs/UI-SYSTEM.md).

```mermaid
flowchart LR
  A[Website URL] --> B[Public website evidence]
  B --> C[Targeted provider research]
  C --> D[12-step single-site dashboard]
  D --> E[PDF and Markdown handoff]
  D --> F[Immutable snapshot history]
  G[Your Google properties or CSVs] -. Account audits only .-> C
```

## Inside the twelve-step audit

| Step | What it helps you investigate | Evidence |
| --- | --- | --- |
| **01 · Baseline** | Search demand, trends, channels and identifiable AI referrals | GSC / GA4 or supplied exports; excluded from guest reports |
| **02 · Technical health** | Crawl findings, canonicals, Lighthouse and indexation | Bounded HTML crawl; mobile/desktop lab audits; connected index inspection |
| **03 · Keywords & SERPs** | Demand, candidate gaps and actual search results | Serpstat, DataForSEO and routed Google SERPs |
| **04 · Authority & backlinks** | Domain benchmarks, referring domains, anchors and link intersections | Moz, Serpstat, SE Ranking and DataForSEO |
| **05 · AI & local visibility** | Actual answers, mentions, citations, local listings and review samples | ChatGPT, Gemini, Google AI Mode, Perplexity and Claude; optional local/grid evidence |
| **06 · Content brief** | A focused topic, proposed sections and evidence-linked priorities | Retained website/research evidence and explicit business context |
| **07 · Working draft** | Reviewable titles, descriptions, outlines and copy | Optional model drafting; unverified facts marked `[NEED]` |
| **08 · Refresh** | Pages losing clicks and queries appearing on several pages | Comparable Google windows when connected; contextual investigation guidance |
| **09 · Internal links** | Observed page/link coverage and deeper link decisions | Actual crawl map and a separate [Pathworthy](https://pathworthy.netlify.app/) handoff |
| **10 · Distribution** | Advertiser matches, creative and destination evidence | Public ad-library research with matching warnings |
| **11 · Community** | Public discussions and video candidates | Search/video evidence requiring topic and community-rule review |
| **12 · Outreach & handoff** | Published contacts and an implementation sequence | Explicit publication domains, or a cited source in automatic previews; no messages sent |

**A complete dashboard is not a guarantee of complete provider coverage.** Local grids need an exact business Place ID and coordinates. Index inspection needs authorized GSC. Empty responses, missing inputs and failed providers are disclosed. The expanded AI capability catalog is separate from the default bounded audit.

## Sources, without another subscription stack

<p>
<img src="site/providers/google-search-console.png" width="28" alt="Google Search Console">&nbsp;
<img src="site/providers/google-analytics.png" width="28" alt="Google Analytics">&nbsp;
<img src="site/providers/moz.png" width="28" alt="Moz">&nbsp;
<img src="site/providers/serpstat.png" width="28" alt="Serpstat">&nbsp;
<img src="site/providers/dataforseo.png" width="28" alt="DataForSEO">&nbsp;
<img src="site/providers/se-ranking.png" width="28" alt="SE Ranking">&nbsp;
<img src="site/providers/cloro.png" width="28" alt="Cloro">&nbsp;
<img src="site/providers/crawl4ai.png" width="28" alt="Crawl4AI">&nbsp;
<img src="site/providers/serper.png" width="28" alt="Serper">&nbsp;
<img src="site/providers/local-falcon.png" width="28" alt="Local Falcon">&nbsp;
<img src="site/providers/tomba.png" width="28" alt="Tomba">
</p>

[Treg](https://treg.to/) routes specific research requests to supported providers. Search Console and Analytics use the customer’s own authorization. Fresh collection incurs provider usage; rebuilding saved reports does not.

This workflow is not a feature-for-feature replacement for Semrush, Ahrefs or Moz Pro. Those suites are comparison examples, not additional integrations. Provider logos identify sources and do not imply partnership.

- [Source ledger and historical sample costs](reports/DATA-SOURCES.md)
- [Collector scope and retention](docs/TOOL.md)
- [Hosted configuration, limits and verified behavior](docs/HOSTED-BETA.md)

## Hosted pricing being tested

| Plan | Proposed monthly price | Reports / full refreshes |
| --- | ---: | ---: |
| **Solo** | **$99** | **4** |
| **Agency** | **$249** | **20** |
| **First trial** | **7 days** | **1 report; verified email + card required** |

Viewing stored work and downloading its files do not consume another credit. Monthly credits do not roll over. **Checkout currently uses Stripe test mode; no live billing is enabled.** The temporary public preview is separate from the account trial.

The owner’s service-assigned super-user account can create account reports without a subscription, report-credit allowance or user spend cap. Its research credential is separate from the capped guest-preview caller. Browser clients cannot assign themselves this role.

The agent/source workflow stays free to use; provider charges and hosting remain separate.

## Run locally

**Node 22.13+** is required (`node:sqlite`).

```sh
npm ci
npm test
npm run build
npm run dev
```

The static product preview opens at **http://127.0.0.1:4173**. Building renders saved evidence; it does not run paid research.

For the private operator research workspace:

```sh
npm run dev:tool
```

Open **http://127.0.0.1:4183/tool/**. It uses your configured Treg CLI or server token and stores private SQLite data under `.local/`. Review a current price/scope plan before collecting.

For hosted functions and accounts, copy `.env.example` to ignored `.env`, configure a **separate Supabase project**, apply the migrations and set server environment variables. Follow [the hosted beta guide](docs/HOSTED-BETA.md) and [production plan](docs/HOSTED-PRODUCT-PLAN.md). Never place server keys in `VITE_*` variables or frontend source.

## Architecture & saved data

| Layer | Implementation |
| --- | --- |
| Splash & dashboard | Static product pages, shared dashboard styles, bundled browser modules |
| Accounts | Supabase Auth, verified-email profiles, Resend delivery |
| Database | Separate Supabase Postgres project with ownership RLS |
| Evidence & exports | Private Supabase Storage, exact original bytes and hashes |
| Research | Fenced Node worker, private SQLite, per-source checkpoints and indexed observations |
| Billing | Dedicated Stripe products, signed/deduplicated webhooks, sandbox Checkout and portal |
| Hosting | Netlify static pages, authenticated functions and background execution |

A browser never receives the Supabase service key or a Treg credential. Guest reports require an unguessable access ticket and contain public website research only. Rate-limit network identifiers are hashed. Report delivery never edits the audited website, starts ads, posts to a community or sends outreach.

Collection is bounded. **All collected data is retained**; this does not mean every record held by every provider is retrieved. Unknown costs remain unknown. Failed or interrupted billed requests are not silently replayed.

## Current verification

- **28 automated tests passed**, covering original example parity, private output boundaries, RLS, trial credits/refunds, super-user exemption, guest limits, ticket checks, source escaping, provider request/privacy bounds and the interaction/data states.
- A real 25-page audit produced all twelve sections, five completed engine answers, mobile/desktop Lighthouse and an evidence-linked working draft. A related-keyword query returned no data and remains disclosed.
- Deployed history and export checks verified owner isolation and unchanged hashes for earlier snapshots.
- The domain-only guest flow collected a real 25-page DistroPixel report, rejected invalid tickets, ignored injected Google/upload fields, and delivered private HTML, Markdown and archive downloads.
- The single-site dashboard was checked on desktop and at 390 px, including answer expansion and historical-version selection.

Before live billing: finish the owner’s signup-to-report acceptance test, verify positive customer GSC/GA4 consent after Treg activation, and complete the remaining operational/retention gates in [the production plan](docs/HOSTED-PRODUCT-PLAN.md).

## For coding agents

Start with [AGENTS.md](AGENTS.md), then [HOSTED-BETA.md](docs/HOSTED-BETA.md).

| Area | Start here |
| --- | --- |
| Single-site dashboard & snapshot selection | `app-ui/report.html`, `app-ui/report.js`, `app-ui/report.css` |
| Account UI & audit form | `app-ui/app.js` |
| Research plans & twelve-step rendering | `tool/full-plan.mjs`, `tool/full-pipeline.mjs`, `tool/playbook.mjs`, `tool/presentation.mjs` |
| Domain-only public audit | `tool/auto-audit.mjs`, `backend/functions/preview-*.mjs` |
| Queue, ownership & roles | `supabase/migrations/`, `backend/admin.mjs` |
| Worker & evidence retention | `worker/research.mjs`, `tool/store.mjs` |
| Brand assets | [Signal Arrow logo and typography](site/BRAND.md) |
| Shared UI components | [Interaction guide](docs/UI-SYSTEM.md), `site/premium-ui.js`, `site/premium-ui.css` |

Preserve the provider orbit and original sample evidence. Keep one property per customer dashboard. Refreshes create new report versions; they never overwrite historical artifacts. Keep live billing off until explicitly approved. `.env`, `.local`, credentials and customer archives never belong in Git or the public build.

---

**SEO GEO GO** · A zer0shot product · [Meet Pathworthy ↗](https://pathworthy.netlify.app/)

[Earlier README and source-workflow history](docs/archive/README-before-hosted-beta.md) · [Production setup](docs/PRODUCTION.md) · [Source provenance](reports/DATA-SOURCES.md)

Interaction patterns adapted from [Interior](https://www.interior.dev/) under its [MIT license](site/INTERIOR-LICENSE.txt).
