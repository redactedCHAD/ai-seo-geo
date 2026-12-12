# Treg Data Sources, Endpoints & Cost Provenance
Generated: 2026-12-12T21:29:20.111Z · Total Metered Treg Spend: $0.4287 ($0.5713 remaining of $1.00 credit)

| Provider | Treg Endpoint ID | Category | Auth | Cost | Metrics Provided |
|---|---|---|---|---|---|
| Google Search Console | `google-search-console/webmasters/v3/sites/.../searchAnalytics/query` | SEO Baseline & Decay | Connected Google OAuth (Own Key) | Free ($0.00) | Clicks, Impressions, CTR, Avg Position, 90d Daily Trend, Brand vs Non-Brand, Striking Distance, 3m vs Prior 3m Decay |
| Google Search Console | `google-search-console/v1/urlInspection/index:inspect` | Technical Indexation | Connected Google OAuth (Own Key) | Free ($0.00) | Googlebot Verdict, Coverage State, Canonical Match, Last Crawl Time |
| Google Analytics 4 | `google-analytics/v1beta/properties/546071079:runReport` | Attribution & AI Traffic | Connected Google OAuth (Own Key) | Free ($0.00) | 90d Sessions, Users, Engagement Rate, Page Views by Channel (including AI Assistant traffic) |
| Google Business Profile | `google-business-profile/v1/accounts` | Local Entity (GEO) | Connected OAuth (Paused on Treg pending Google API review) | Free ($0.00) | Auto-enables once Google API approval completes on Treg |
| Moz Links API | `moz.web.url.metrics` | Authority & Link Equity | Treg Managed Key | $0.00667 / domain | Domain Authority (DA), Page Authority (PA), Spam Score, Linking Root Domains, External Links vs Market Peers |
| Serpstat | `serpstat.google.keywords.ideas & volume` | Keyword Intelligence | Treg Managed Key | $0.0005 / keyword | US Monthly Search Volume, Keyword Difficulty (KD), CPC, Competition, Search Intent |
| Serpstat | `serpstat.google.domain.overview & serpstat.web.backlinks.summary` | Market Benchmarking | Treg Managed Key | $0.0025 / domain | Estimated Organic Traffic, Visibility Score, Ranking Keywords, Referring Domains, Total Backlinks |
| Crawl4AI (via Treg Router) | `treg.google.serp.organic -> crawl4ai.google.serp.organic` | Live Google US SERPs | Treg Routed | $0.00038 / SERP | Live Top-10 Google US Organic Results, Titles, Snippets, Competitor Frequency |
| DataForSEO Labs | `dataforseo.google.domain.ranked_keywords` | Competitor Gaps | Treg Managed Key | ~$0.012 / domain | Competitor Top-20 Ranking Keywords, Volume, KD, Ranking URLs |
| DataForSEO Lighthouse | `dataforseo.x.on-page-lighthouse-live-json` | Core Web Vitals | Treg Managed Key | $0.0035 / audit | Mobile & Desktop Lighthouse v13.4 Scores (Perf, A11y, Best Practices, SEO) + LCP, CLS, FCP, TBT, SI, TTFB |
| Cloro (ChatGPT Live) | `cloro.ai-search.chatgpt.scrape` | AEO · ChatGPT US | Treg Managed Key | $0.0028 / run | Live ChatGPT US Web-Search Answers (3 runs/prompt), Brand Mentions, Cited URLs & Brand Accuracy Check |
| Cloro (Gemini Live) | `cloro.ai-search.gemini.scrape` | AEO · Google Gemini | Treg Managed Key | $0.0024 / run | Live Google Gemini US Answers, Brand Mentions & Cited Sources |
| Cloro (Google AI Mode) | `cloro.google.serp.ai_mode` | AEO · Google AI Mode | Treg Managed Key | $0.0024 / run | Live Google AI Mode Answers, Citations & Source Domains |
| DataForSEO (Perplexity) | `dataforseo.x.ai-optimization-perplexity-llm-responses-live` | AEO · Perplexity Sonar | Treg Managed Key | $0.0058 / run | Live Perplexity Sonar Web-Search Responses & Inline Source Annotations |
| Serper Places API | `serper.google.serp.places` | GEO · Google Maps Pack | Treg Managed Key | $0.0010 / query | Live Google Maps Local Pack Rankings, Star Ratings, Review Counts, Categories & Addresses |
