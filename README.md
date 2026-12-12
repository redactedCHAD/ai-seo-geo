# AEO / SEO / GEO Intelligence Dossier — DistroPixel.com & SEOlittleton.com

Live 12-step **Treg AI SEO Playbook** audit and interactive dashboard for **DistroPixel.com** and **SEOlittleton.com**, backed by 15 live Treg endpoints and connected Google OAuth accounts.

## Quick Start
- Open `exports/ai-seo-dossier-standalone.html` directly in any browser (zero dependencies), **or**
- Run `node scripts/serve-dashboard.mjs` and visit `http://localhost:4173`.

## Live Data Sources & Treg Spend (`$0.4287` of `$1.00` credit)
- **Google Search Console OAuth (Free):** 90-day baselines, brand/non-brand split, striking distance, URL inspections, 3m vs prior 3m decay
- **Google Analytics 4 OAuth (Free):** 90-day acquisition channels including verified **AI Assistant** referral traffic
- **Moz Links API (`moz.web.url.metrics`):** Domain Authority, Page Authority, Spam Score & Linking Root Domains vs market peers
- **Serpstat (`serpstat.google.keywords.*`, `domain.overview`, `backlinks.summary`):** US volume, KD, CPC, search intent & market traffic benchmarks
- **DataForSEO (`ranked_keywords`, `on-page-lighthouse-live-json`, `perplexity-llm-responses-live`):** Competitor keyword gaps, Mobile/Desktop Lighthouse v13.4 Core Web Vitals, and live Perplexity Sonar answers
- **Cloro (`chatgpt.scrape`, `gemini.scrape`, `google.serp.ai_mode`):** Live 4-engine AEO visibility & citation audits
- **Crawl4AI (`treg.google.serp.organic`):** Live Google US top-10 SERPs
- **Serper (`serper.google.serp.places`):** Live Google Maps Local Pack rankings & competitor review benchmarks

## Folder Structure
- `dashboard/` — Interactive editorial dashboard with hover/click metric tooltips & full data-source provenance
- `exports/ai-seo-dossier-standalone.html` — Single-file offline HTML bundle (email-attachment ready)
- `exports/email-body.html` — Inline-CSS email-client-safe HTML summary
- `reports/distropixel/` & `reports/seolittleton/` — All 12-step playbook markdown & CSV deliverables + `authority-aeo-geo.md`
- `reports/DATA-SOURCES.md` — Complete endpoint & cost provenance ledger
- `scripts/` — Reproducible Treg data collectors & report builders
