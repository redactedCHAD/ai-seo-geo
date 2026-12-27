# SEO GEO GO · Video C

**Approved for private draft production · Maximum 55 seconds · Site and ad release require review**

The owner approved production with the DistroPixel Fish voice and real demo screens. The implementation targets 54 seconds in `promo/paid-ads/video-c.tsx`. Original planning decisions below remain recorded; the final production receipt is in `promo/paid-ads/README.md`.

## Idea

**Keep the featured research. Cut the dashboard stack.**

For a business owner who needs an actionable periodic report, demonstrate the actual measurements, show where they come from, then explain when paying for several separate platforms may be unnecessary. This is a data demonstration with a subscription argument, rather than a wall of logos.

Use the existing DistroPixel public example, visibly dated December 12, 2026. Use actual report components and evidence; never invent sample values, provider successes or customer savings. This is a composited walkthrough of saved evidence, not a fresh live audit.

## 55-second storyboard

| Time | Picture and motion | Main message |
| --- | --- | --- |
| 0–4s | Short glasses/white-tee presenter opening, followed by a continuous push into a nearly full-screen real report. | “Paying for several SEO tools just to get one useful report?” |
| 4–11s | Actual mobile Lighthouse panel. Emphasize the saved performance score, LCP and CLS in sequence without altering the panel. Small badge: DataForSEO → Google Lighthouse. | Concrete performance measurements, not an unexplained score. |
| 11–20s | Actual AI answer and citation detail. Show one readable answer, then source URLs. Compact labels distinguish Cloro’s ChatGPT/Gemini/AI Mode collection from DataForSEO’s web-enabled Claude/Perplexity API responses. | Which answers mention you, and which sites they cite, for the tested questions. |
| 20–28s | Real keyword/search-result components with one selected keyword and visible returned volume/CPC, then competing result URLs. Labels: Serpstat → keyword estimates; routed SERP → Google results. | Demand estimates and competitors actually appearing for selected searches. |
| 28–35s | Actual authority/referring-domain/anchor components. Keep one primary detail readable; transition a source badge rather than stacking tiny dashboards. | Moz authority metrics and SE Ranking referring domains/anchor samples. |
| 35–42s | Real action expanded into supporting evidence, then PDF/developer-brief controls. Brief optional-data note rather than an OAuth screen. | Turn the research into a prioritized action list and a usable handoff. GSC/GA4 optional. |
| 42–50s | Clean comparison card, separate from the provider-source graphics: Semrush Starter $199 + Ahrefs Lite $129 = $328/month. Then SEO GEO GO’s proposed $99/4-reports offer, clearly marked as the planned offer. | If those subscriptions serve these reporting needs, a scoped report can reduce the stack. |
| 50–55s | Branded close with real sample report thumbnail and one CTA. | “Explore the sample report.” No live billing or campaign launch. |

Transitions: carry a shared report frame through each shot, use restrained overlapping motion, and reserve still reading time after each move. The dashboard remains the hero. Use approximately 1080×1500 of the portrait frame for data, safe-zone captions and persistent short source badges. Avoid fast miniature screen montages.

## Proposed narration

> Paying for several SEO tools just to get one useful report? SEO GEO GO brings the research together. Lighthouse performance, through DataForSEO. AI answers and citations, through Cloro and DataForSEO. Keyword demand from Serpstat. Google search results, with the competing sites in view. Authority metrics from Moz. Referring domains and anchor text from SE Ranking. Then a prioritized action list, with evidence and a handoff for your developer. If separate subscriptions are only serving these reporting needs, you may be able to cut hundreds from your monthly stack. Keep the featured research, with clear report limits. Explore the sample report.

Approximately 100 words; aim for conversational delivery with pauses for the data. Reuse the selected DistroPixel Fish voice through Treg. If the opening uses a newly synchronized presenter, use the same authorized glasses/white-tee reference and supported HeyGen workflow. Quote current costs before any paid generation. No new voice clone and no music planned.

## Data → API provider → underlying source

This map comes from the current `tool/full-plan.mjs` collector specification, checked against the historical source ledger. A planned endpoint is not proof that a particular report returned usable data. Only include a field in the video when its saved public evidence supports it.

| Report evidence | API route / provider | Underlying source and important scope |
| --- | --- | --- |
| Mobile/desktop performance, LCP, CLS and category scores | DataForSEO `dataforseo.x.on-page-lighthouse-live-json` | Google Lighthouse lab tests. Do not describe these as real-user CrUX measurements. |
| Answer text, mentions and cited URLs for selected questions | Cloro `cloro.ai-search.chatgpt.scrape`, `cloro.ai-search.gemini.scrape`, `cloro.google.serp.ai_mode` | ChatGPT, Gemini and Google AI Mode collection. Show returned evidence, not a market-wide visibility claim. |
| Web-enabled answers and citations | DataForSEO `dataforseo.x.ai-optimization-perplexity-llm-responses-live`, `dataforseo.x.ai-optimization-claude-llm-responses-live` | Perplexity/Claude API responses. Keep them distinct from consumer-interface scraping. |
| Keyword demand and related ideas | Serpstat `serpstat.google.keywords.volume`, `serpstat.google.keywords.ideas` | Provider estimates for selected US/English keywords. Use returned volume/CPC only when present. |
| Google result position, title and competing URL | `treg.google.serp.organic` | Google organic results for selected queries; identify the actual downstream provider from the saved call receipt. Treg is routing, not a second independent dataset. |
| Domain/page authority and link metrics | Moz `moz.web.url.metrics` | Moz’s proprietary metrics, not Google ranking scores. |
| Referring domains and anchor text | SE Ranking `seranking.web.linking_domains.list`, `seranking.web.anchors.list` | Returned backlink samples; not a full unrestricted backlink database. |
| Optional peer backlink intersection | DataForSEO `dataforseo.x.backlinks-domain-intersection-live` | Requires supplied competitors; show only a successful saved result. |
| Optional local listings/reviews | Serper `serper.google.serp.places`, `serper.google.serp.reviews` | Google Maps samples; requires location. A Local Falcon 3×3 grid additionally needs a Place ID and coordinates. |
| Optional advertising/community/video research | Crawl4AI Meta Ad Library route; routed Google SERP; Serper video SERP | Meta Ad Library samples, Google-indexed Reddit results and Google video results. No ad-performance metrics, full Reddit firehose or direct YouTube API claim. |
| Optional published outreach contacts | Tomba `tomba.companies.emails.list` | Public contact research for specified domains. Do not imply deliverability verification or that outreach was sent. |
| Optional first-party search/traffic | Authorized GSC/GA4 connectors | Customer-authorized Google properties. Not required for the public-data report and not included in the paid-platform savings calculation. |

The present collector bounds include up to 25 pages, five supplied keywords, three keyword SERPs, three supplied prompts and three competitor domains. Some sections are conditional. Do not promise every source or a fixed “23 successful sources” in every report. The ranked-keyword route has a known recent failure and must not be presented as guaranteed coverage; the main edit can demonstrate competing Google result URLs instead.

## Subscription comparison

Pricing checked December 26, 2026 (Mountain time), on primary vendor pages:

| Selected monthly plan | List price | Source |
| --- | --- | --- |
| Semrush Starter, SEO + AI Search | $199/month | [Semrush pricing](https://www.semrush.com/pricing/seo-ai-search/) |
| Ahrefs Lite | $129/month | [Ahrefs pricing](https://ahrefs.com/pricing) |
| Illustrative combined stack | **$328/month** | Arithmetic, before applicable tax |
| SEO GEO GO planned Solo offer | **$99/month, four reports/refreshes** | Current approved beta offer; billing remains off |

The illustrative difference is $229/month for someone currently paying for both selected monthly plans whose needs are covered by our report scope. This is not a typical-customer savings statistic. Lower-priced/free plans, annual discounts and different platform capabilities exist. Refresh pricing before a public release.

Readable qualifier on the comparison card: **“Illustrative monthly plans. Different features and limits. Savings depend on your current stack and reporting needs.”**

Semrush and Ahrefs belong only on the comparison card, not in the report’s API-source chain: this collector does not pull their datasets. Avoid “all the same data,” “cancel everything,” full platform equivalence, unlimited research, guaranteed savings or implying an affiliation. The positive promise is access to the specifically demonstrated research through a bounded report, without maintaining a separate subscription to each of its API providers.

## Production and review gate

1. Owner reviews this plan, especially the comparison and narration.
2. Check each chosen public sample component against its evidence; replace an unsupported shot with supported evidence rather than new invented values. No metered audit merely to produce creative.
3. Quote current Fish/HeyGen generation costs; generate only after plan approval.
4. Capture real components at readable scale, build a 1080×1920 edit no longer than 55 seconds, and inspect a storyboard before the final draft render.
5. Return the private draft for owner review. Do not add to the site, deploy the VSL, enable billing or launch ads as part of creative production.
