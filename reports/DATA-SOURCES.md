# Treg Data Sources, Endpoints & Cost Provenance
Generated: 2026-12-12T21:58:36.442Z · Total Metered Treg Spend: $0.7984 ($0.2016 remaining of $1.00 credit)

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
| DataForSEO Backlinks | `dataforseo.x.backlinks-domain-intersection-live` | Backlink Optimization | Treg Managed Key | $0.0242 / call | Competitor Link Intersect — Referring Domains Linking to Rivals but NOT You |
| SE Ranking Backlinks | `seranking.web.linking_domains.list & web.anchors.list` | Backlink & Anchor Audit | Treg Managed Key | $0.000179 / row | Your Referring Domains, Inlink Rank, Follow/Nofollow & Anchor Text Distribution |
| DataForSEO (Claude 5.5) | `dataforseo.x.ai-optimization-claude-llm-responses-live` | AEO · Claude Live Web | Treg Managed Key | ~$0.011–$0.045 / run | Live Anthropic Claude Sonnet 5.5 Web-Search Answers (Geo-Localized to Littleton for SEOlittleton) |
| Crawl4AI Meta Ad Library | `crawl4ai.meta-ads.library.advertiser` | GTM · Competitor Ad Spy | Treg Managed Key | $0.00165 / advertiser | Live Active Facebook & Instagram Ads, Copy, CTAs & Formats of Direct Competitors |
| Local Falcon | `localfalcon.google.maps.rank` | GEO · 3x3 Map Heatmap | Treg Managed Key | $0.0064 / coordinate | Neighborhood-Level 3x3 Google Maps Rank Grid Across Littleton, Highlands Ranch & Centennial |
| Serper Reviews API | `serper.google.serp.reviews` | GEO · Review Mining | Treg Managed Key | $0.0010 / business | Live Customer Reviews of Local Map Pack Leaders for Positioning & FAQ Mining |
| Tomba Email Finder | `tomba.companies.emails.list` | GTM · Outreach Contacts | Treg Managed Key | $0.0089 / domain | Verified Editor & Team Email Addresses for Step 12 AI-Cited Publication Outreach |
| Serper Google Videos | `serper.google.serp.videos` | Community · YouTube | Treg Managed Key | $0.0010 / query | Top Ranking YouTube Videos for Buyer Prompts (Step 12 Video & Comment Opportunities) |
