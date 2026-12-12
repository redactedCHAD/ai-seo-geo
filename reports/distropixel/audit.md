# Step 2 · Crawlability, AI Bots & Index Audit — distropixel.com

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
| /work/andromeda-meta-ad-creatives.html | 200 | PASS | Submitted and indexed | Unlinked | Andromeda Meta Ads + Short-Form Video Case Study - DistroPixel | Index OK / Snippet OK |
| / | 200 | PASS | Submitted and indexed | 0 | DistroPixel - Creative Production, Paid Ads & Web Growth | Index OK / Snippet OK |
| /about | 200 | NEUTRAL | Alternate page with proper canonical tag | 1 | About DistroPixel & Founder Zach Bailey | Index OK / Snippet OK |
| /about.html | 200 | PASS | Submitted and indexed | Unlinked | About DistroPixel & Founder Zach Bailey | Index OK / Snippet OK |
| /contact | 200 | NEUTRAL | Alternate page with proper canonical tag | 1 | Start a Digital Media Project - Contact DistroPixel | Index OK / Snippet OK |
| /contact.html | 200 | PASS | Submitted and indexed | Unlinked | Start a Digital Media Project - Contact DistroPixel | Index OK / Snippet OK |
| /insights/ | 200 | PASS | Submitted and indexed | 1 | Digital Media Strategy Insights - DistroPixel | Index OK / Snippet OK |
| /insights/digital-media-agency.html | 200 | PASS | Submitted and indexed | Unlinked | What Does a Digital Media Agency Do? - DistroPixel | Index OK / Snippet OK |
| /insights/marketing-measurement-basics.html | 200 | PASS | Submitted and indexed | Unlinked | Marketing Measurement: CAC, LTV & ROAS Explained - DistroPixel | Index OK / Snippet OK |
| /insights/search-content-paid-media.html | 200 | NEUTRAL | Crawled - currently not indexed | Unlinked | How Search, Content & Paid Media Work Together - DistroPixel | Index OK / Snippet OK |

## Ranked Fixes (Evidence-Backed)
1. **[P0] Fix extensionless vs .html URL split (2 top pages affected)** (Canonical / Internal Links)
   - *Evidence:* /about, /contact return HTTP 200 and are marked "Alternate page with proper canonical tag" in GSC while sitemap.xml uses .html URLs. Result: 10 sitemap URLs show 0 matching internal links.
   - *Action:* Standardize internal nav/body links to match canonical URLs (either all .html or 301 redirect .html -> extensionless and update sitemap.xml + canonical tags).
2. **[P0] 1 inspected page(s) not indexed in Google** (Indexation)
   - *Evidence:* /insights/search-content-paid-media.html: Crawled - currently not indexed
   - *Action:* Strengthen unique proof/copy, add 2–3 contextual internal links from indexed pages, and request indexing in Search Console.
3. **[P0] Missing in 5 of 5 buyer questions in live ChatGPT web search** (AI Visibility (Step 5 & 12))
   - *Evidence:* Brand named in 0/15 total runs. Zero mentions on: "What are the best creative agencies for Meta ads and short-form video produ..."
   - *Action:* Earn mentions on top-cited third-party directories/lists (Step 12) and publish dedicated, proof-backed service pages targeting the missed buyer questions.
4. **[P1] Zero branded clicks in Search Console (last 90 days)** (Brand Demand & CTR)
   - *Evidence:* Brand queries: 0, non-brand: 7, withheld: 1 clicks.
   - *Action:* Pair off-site mentions (Step 12) and case-study distribution on LinkedIn/X/YouTube with a high-intent Meta Ads Creative landing page (Step 6).
5. **[P2] 13 sitemap pages have <= 2 internal links** (Internal Linking)
   - *Evidence:* /services/creative-production.html (0 inlinks), /services/paid-media.html (0 inlinks), /services/web-conversion.html (0 inlinks), /work/andromeda-meta-ad-creatives.html (0 inlinks)
   - *Action:* Add contextual links from high-authority hub pages (see Step 9 internal link map).
