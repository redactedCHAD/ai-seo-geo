# AEO / SEO / GEO Intelligence Dossier — DistroPixel.com & SEOlittleton.com

Live 12-step **Treg AI SEO Playbook** intelligence suite and standalone interactive dashboard for **DistroPixel.com** and **SEOlittleton.com**, powered by **23 live Treg endpoints** and connected Google OAuth accounts.

## Quick Start
- **Offline / Single-File:** Open `exports/ai-seo-dossier-standalone.html` directly in any browser (zero dependencies, full interactive tooltips & charts).
- **Local Server:** Run `node scripts/serve-dashboard.mjs` and open `http://localhost:4173`.

## Key Features
- **Standalone Property Command Centers:** Switch cleanly between `DistroPixel.com` and `SEOlittleton.com`, benchmarked directly against each site's real market competitors.
- **Hover & Click `(i)` Metric Tooltips:** Every KPI and key table metric reveals a plain-English definition plus the exact Treg endpoint & pricing behind the number.
- **Full 12-Step Treg AI SEO Playbook:** GSC baselines & striking distance, technical/bot/CWV audits, Serpstat keywords & live US SERPs, Moz/Serpstat authority & backlink intersect, 5-engine AEO + Local GEO, content briefs & `[NEED]` fact-check guardrails, decay refresh, internal link maps, and Step 12 outreach & community monitoring.

## All 23 Live Data Sources & Treg Spend (`$0.7984` of `$1.00` Credit)
| Category | Provider / Connector | Treg Endpoint(s) |
|---|---|---|
| **SEO Baseline, Indexation & Decay** | Google Search Console (Free OAuth) | `searchAnalytics/query`, `v1/urlInspection/index:inspect`, `sitemaps` |
| **Traffic & AI Assistant Attribution** | Google Analytics 4 (Free OAuth) | `v1beta/properties/546071079:runReport` |
| **Authority & Link Equity** | Moz Links API | `moz.web.url.metrics` (DA, PA, Spam Score, Linking RDs vs market peers) |
| **Backlink Optimization & Anchors** | DataForSEO + SE Ranking | `backlinks-domain-intersection-live`, `seranking.web.linking_domains.list`, `web.anchors.list` |
| **Keyword Intelligence & Peer Traffic** | Serpstat | `serpstat.google.keywords.ideas`, `keywords.volume`, `domain.overview`, `backlinks.summary` |
| **Live Google US SERPs & Competitor Gaps** | Crawl4AI + DataForSEO Labs | `treg.google.serp.organic`, `dataforseo.google.domain.ranked_keywords` |
| **Core Web Vitals (Mobile & Desktop)** | DataForSEO Lighthouse v13.4 | `dataforseo.x.on-page-lighthouse-live-json` |
| **5-Engine AEO Visibility** | Cloro + DataForSEO | `cloro.ai-search.chatgpt.scrape`, `cloro.ai-search.gemini.scrape`, `cloro.google.serp.ai_mode`, `perplexity-llm-responses-live`, `claude-llm-responses-live` |
| **Local Pack, Reviews & 3×3 Geo-Grid (GEO)** | Serper + Local Falcon | `serper.google.serp.places`, `serper.google.serp.reviews`, `localfalcon.google.maps.rank` |
| **GTM Ad Spy, Outreach & Community** | Crawl4AI + Tomba + Serper | `crawl4ai.meta-ads.library.advertiser`, `tomba.companies.emails.list`, `serper.google.serp.videos` |

## Repository Structure
- `dashboard/` — Editorial interactive web dashboard (`index.html`, `styles.css`, `app.js`, `data.js`)
- `exports/ai-seo-dossier-standalone.html` — Single-file offline HTML bundle (email-attachment ready)
- `exports/email-body.html` — Inline-CSS email-client-safe HTML executive summary
- `reports/distropixel/` & `reports/seolittleton/` — All 12-step playbook markdown/CSV deliverables (`baseline.md`, `striking.csv`, `audit.md`, `keywords.csv`, `gaps.csv`, `ai-answers.md`, `brief.md`, `refresh.md`, `links.md`, `mentions.md`, `log.md`, `authority-aeo-geo.md`, `v2-backlinks-gtm-community.md`)
- `reports/DATA-SOURCES.md` — Complete 23-endpoint & cost provenance ledger
- `scripts/` — Reproducible Treg data collectors (`collect-free.mjs`, `collect-metered.mjs`, `collect-enriched.mjs`, `collect-v2.mjs`) and builders (`build-reports-and-data.mjs`, `build-exports.mjs`, `serve-dashboard.mjs`)

## Refreshing Data
```bash
node scripts/collect-free.mjs
node scripts/collect-metered.mjs
node scripts/collect-enriched.mjs
node scripts/collect-v2.mjs
node scripts/build-reports-and-data.mjs
node scripts/build-exports.mjs
```
