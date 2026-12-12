# Step 2 · Crawlability, AI Bots & Index Audit — seolittleton.com

## Bot Access (robots.txt)
| Bot | Role | Status | Matched Rule |
|---|---|---|---|
| Googlebot | Search / Citation | Allowed | `*` |
| Bingbot | Search / Citation | Allowed | `*` |
| OAI-SearchBot | Search / Citation | Allowed | `*` |
| Claude-SearchBot | Search / Citation | Allowed | `*` |
| PerplexityBot | Search / Citation | Allowed | `*` |
| GPTBot | Training | Allowed | `*` |
| ClaudeBot | Training | Allowed | `*` |

## Top 10 Pages — GSC Inspection & Live HTML
| URL | HTTP | GSC Verdict | Coverage | Click Depth | Title | Noindex/Nosnippet |
|---|---:|---|---|---:|---|---|
| / | 200 | PASS | Submitted and indexed | 0 | Local SEO Company in Littleton, CO - SEO Littleton | Index OK / Snippet OK |
| /services/google-business-profile.html | 200 | PASS | Submitted and indexed | 1 | Google Business Profile Help in Littleton, CO - SEO Littleton | Index OK / Snippet OK |
| /case-studies/littleton-floor-coatings.html | 200 | PASS | Submitted and indexed | 1 | Littleton Floor Coatings SEO Case Study - SEO Littleton | Index OK / Snippet OK |
| /highlands-ranch-seo.html | 200 | PASS | Submitted and indexed | 1 | SEO Highlands Ranch, CO - Local SEO for Service Businesses | Index OK / Snippet OK |
| /insights/ai-search-visibility-strategy.html | 200 | PASS | Submitted and indexed | 1 | AI Search Visibility: A Durable AEO &amp; GEO Strategy | Index OK / Snippet OK |
| /learn/ | 200 | PASS | Submitted and indexed | 1 | Free Local SEO Tools & AI Marketing Guides - SEO Littleton | Index OK / Snippet OK |
| /learn/how-to-read-google-search-console.html | 200 | PASS | Submitted and indexed | 2 | How to Read Google Search Console for Local SEO | Index OK / Snippet OK |
| /learn/local-citations-guide.html | 200 | PASS | Submitted and indexed | 2 | Local Business Citation Finder & Listings Guide | Index OK / Snippet OK |
| /about.html | 200 | PASS | Submitted and indexed | 1 | About SEO Littleton - Owner-Led Local Search Help | Index OK / Snippet OK |
| /centennial-seo.html | 200 | PASS | Submitted and indexed | 1 | SEO Centennial, CO - Local SEO for Service Businesses | Index OK / Snippet OK |

## Ranked Fixes (Evidence-Backed)
1. **[P0] Resolve homepage vs /learn/ cannibalization on "littleton seo" & "seo littleton co"** (Cannibalization)
   - *Evidence:* GSC shows /learn/ ranking #6.4 for "littleton seo" (231 imps) and #7.0 for "seo littleton co" (123 imps), while /learn/how-much-does-local-seo-cost.html ranks #19.3 for "seo littleton" (249 imps) instead of the homepage.
   - *Action:* Tighten homepage H1/title/internal anchors around "Littleton SEO", add prominent contextual links from /learn/ and the pricing guide back to /, and differentiate /learn/ title to "Local SEO Guides & Playbooks".
2. **[P1] Missing in 2 of 5 buyer questions in live ChatGPT web search** (AI Visibility (Step 5 & 12))
   - *Evidence:* Brand named in 9/15 total runs. Zero mentions on: "What are the best SEO agencies near Highlands Ranch and Littleton, Colorado..."
   - *Action:* Earn mentions on top-cited third-party directories/lists (Step 12) and publish dedicated, proof-backed service pages targeting the missed buyer questions.
3. **[P1] Add explicit author bylines & schema on 1 editorial/case-study page(s)** (E-E-A-T / Authorship)
   - *Evidence:* No author byline or structured author signal detected on: /learn/
   - *Action:* Add a visible author bio ("Written by Zach Bailey...") linking to the About/Author page on every article and case study.
4. **[P2] Legacy HTTP URL recorded impressions in Search Console** (Protocol Hygiene)
   - *Evidence:* http://seolittleton.com/ had 41 impressions in the prior 3-month window.
   - *Action:* Verify server-level 301 redirect from http:// to https:// and HSTS header so link equity never splits.
5. **[P2] 8 sitemap pages have <= 2 internal links** (Internal Linking)
   - *Evidence:* /ken-caryl-seo.html (2 inlinks), /downtown-littleton-seo.html (2 inlinks), /services/dental-practices.html (2 inlinks), /learn/seo-vs-geo-vs-aeo.html (2 inlinks)
   - *Action:* Add contextual links from high-authority hub pages (see Step 9 internal link map).
