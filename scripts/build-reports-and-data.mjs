import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE = path.resolve(process.env.AUDIT_WORKSPACE || fileURLToPath(new URL('..', import.meta.url)));

const SITE_META = {
  distropixel: {
    brand: 'DistroPixel',
    domain: 'distropixel.com',
    accent: '#C83E2B',
    tagline: 'Connected marketing. Real growth signals.',
    what: 'Founder-led creative production, paid social (Meta Ads), short-form video, and conversion web design agency.',
    who: 'Growth-stage brands and businesses that want paid ads, creative, landing pages, and measurement working as one connected system.',
    topic: 'Meta Ads creative production & performance creative agency',
    bestFor: 'Coordinated paid-social creative (static + vertical short-form video) paired with conversion-focused web pages and clean attribution.',
    relevantGapRegex: /(meta|facebook|paid|social|creative|ad |ads|video|ugc|agency|marketing|conversion|cro|landing|media|tiktok|instagram|performance|brand|growth|design|shopify|ecommerce)/i,
    topBrief: {
      targetKeyword: 'meta ads creative agency / meta ads agency',
      volume: 480,
      kd: 2,
      cpc: 19.69,
      why: 'Ultra-low competition (KD 2 on Serpstat) with $19.69 CPC and direct alignment with DistroPixel’s Andromeda Meta Ads case study.',
      title: 'Meta Ads Creative Agency: Static + Short-Form Video Built for Andromeda',
      headings: [
        'Why most Meta ad accounts stall on creative fatigue (not media buying)',
        'The connected creative system: 4:5 statics + vertical shorts + landing page match',
        'Inside our Andromeda Meta creative sprint (real deliverables & timelines)',
        'How creative production and paid media pricing compares',
        'How we measure real growth signals beyond platform ROAS',
      ],
      ownerQuestions: [
        '[NEED: Starting monthly retainer or sprint price for Meta creative + paid media]',
        '[NEED: Typical turnaround time from kickoff to first live ad batch]',
        '[NEED: 1–2 verified metrics from the AdsAgentMeta.com Andromeda campaign (CTR, thumb-stop rate, or CPA lift)]',
        '[NEED: Minimum monthly ad spend you recommend before hiring DistroPixel]',
      ],
    },
    internalLinkSuggestions: [
      {
        from: 'https://distropixel.com/ (Header & Footer Nav)',
        to: 'https://distropixel.com/about.html, /contact.html, /work/andromeda-meta-ad-creatives.html',
        anchor: 'Fix extensionless links -> canonical .html URLs (or standardize 301 redirects)',
        sentence: 'Update all nav and body links so internal hrefs match sitemap.xml and <link rel="canonical"> exactly, eliminating GSC "Alternate page with proper canonical tag" splits.',
      },
      {
        from: 'https://distropixel.com/insights/digital-media-agency.html',
        to: 'https://distropixel.com/services/creative-production.html',
        anchor: 'creative production for paid social',
        sentence: 'When paid campaigns stall, the bottleneck is almost always creative production for paid social rather than bid settings.',
      },
      {
        from: 'https://distropixel.com/insights/marketing-measurement-basics.html',
        to: 'https://distropixel.com/services/paid-media.html',
        anchor: 'paid media management',
        sentence: 'Clean conversion tracking is the foundation of our paid media management sprints so every creative test ties back to revenue.',
      },
      {
        from: 'https://distropixel.com/services/paid-media.html',
        to: 'https://distropixel.com/work/andromeda-meta-ad-creatives.html',
        anchor: 'Andromeda Meta ad creative case study',
        sentence: 'See how three static concepts and two vertical shorts worked together in our Andromeda Meta ad creative case study.',
      },
    ],
    mentionPitches: [
      {
        targetUrl: 'https://fifthdimension.agency/transmissions/best-creative-strategy-agencies/',
        site: 'Fifth Dimension',
        type: 'Editorial "Best Creative Strategy Agencies" list (cited 3x by ChatGPT)',
        pitch: 'Hi [NEED: Editor Name] — I saw your roundup of creative strategy agencies and noticed you highlight teams that pair creative production with paid social testing. I run DistroPixel (distropixel.com), a founder-led creative and paid media studio focused on connected Meta Andromeda creative sprints (4:5 statics + vertical shorts + conversion pages). If you update the list for 2027, we would love to be considered for the boutique/founder-led slot — happy to share our AdsAgentMeta case study and [NEED: 1 verified performance stat].',
      },
      {
        targetUrl: 'https://reverbico.com/blog/top-meta-ads-creative-agencies-in-2027/',
        site: 'Reverbico',
        type: '2027 Meta Ads Creative Agencies list (cited 3x by ChatGPT)',
        pitch: 'Hi [NEED: Editor Name] — Your 2027 Meta ads creative agencies guide popped up in our research on boutique paid-social studios. DistroPixel (distropixel.com) builds coordinated Meta ad creative (static + short-form vertical video) alongside landing pages and measurement for [NEED: ideal client stage / price tier]. Would love to submit DistroPixel for your next refresh.',
      },
      {
        targetUrl: 'https://clutch.co',
        site: 'Clutch / DesignRush / Agency Directories',
        type: 'Independent review directories (high weight in ChatGPT, Gemini & Perplexity citations)',
        pitch: 'Create verified agency profiles for DistroPixel (distropixel.com) on Clutch and DesignRush with 3+ verified client reviews citing "Meta ads creative", "short-form video", and "conversion web design". Use "DistroPixel" or "distropixel.com" as link text only.',
      },
    ],
  },
  seolittleton: {
    brand: 'SEO Littleton',
    domain: 'seolittleton.com',
    accent: '#1A6B4F',
    tagline: 'Local SEO for Littleton service businesses.',
    what: 'Owner-operated local SEO agency in Littleton, CO specializing in Google Business Profile optimization, local service pages, and AI search visibility.',
    who: 'Littleton, Highlands Ranch, Centennial, and South Denver home service & local businesses that need calls and booked jobs from Google and AI search.',
    topic: 'Local SEO & Google Business Profile optimization in Littleton, CO',
    bestFor: 'Transparent, owner-operated local SEO for Littleton & South Denver service businesses (backed by live local case studies like Littleton Floor Coatings).',
    relevantGapRegex: /(seo|local|google|business|profile|map|maps|littleton|denver|colorado|citation|review|agency|company|marketing|audit|ranking|search|aeo|geo|contractor|plumber|hvac|dental|roofing)/i,
    topBrief: {
      targetKeyword: 'seo company littleton co / highlands ranch seo',
      volume: 3600,
      kd: 22,
      cpc: 6.33,
      why: 'SEOlittleton already wins 3/3 ChatGPT runs & 3/3 Perplexity citations for Littleton local SEO & GBP, but scores 0/3 on "Highlands Ranch & Littleton" and suffers homepage vs /learn/ cannibalization on "littleton seo" (pos 6.4).',
      title: 'Highlands Ranch & Littleton Local SEO: Transparent Pricing, Map Pack Results & AI Search Visibility',
      headings: [
        'Why South Denver service businesses choose an owner-operated Littleton SEO partner',
        'Local SEO & Google Business Profile deliverables (what happens in days 1–90)',
        'Real local proof: Littleton Floor Coatings case study & map-pack lift',
        'How much local SEO costs in Littleton, Highlands Ranch & Denver',
        'Getting recommended by ChatGPT, Perplexity & Google AI Overviews in Littleton',
      ],
      ownerQuestions: [
        '[NEED: Exact monthly retainer range or packages for Littleton / Highlands Ranch clients]',
        '[NEED: Verified call/lead lift numbers from Littleton Floor Coatings or another South Denver client]',
        '[NEED: Specific service areas & industries you prioritize (e.g., epoxy/flooring, HVAC, dental, roofing)]',
      ],
    },
    internalLinkSuggestions: [
      {
        from: 'https://seolittleton.com/learn/',
        to: 'https://seolittleton.com/',
        anchor: 'Local SEO services in Littleton, CO',
        sentence: 'Add a clear top-of-page canonical CTA linking from /learn/ back to the homepage to resolve "littleton seo" (pos 6.4) and "seo littleton co" (pos 7.0) cannibalization.',
      },
      {
        from: 'https://seolittleton.com/learn/how-much-does-local-seo-cost.html',
        to: 'https://seolittleton.com/',
        anchor: 'Littleton local SEO company',
        sentence: 'When comparing quotes from a Littleton local SEO company, look at whether Google Business Profile management and service pages are included in the base scope.',
      },
      {
        from: 'https://seolittleton.com/highlands-ranch-seo.html',
        to: 'https://seolittleton.com/case-studies/littleton-floor-coatings.html',
        anchor: 'Littleton Floor Coatings local SEO case study',
        sentence: 'See how our South Denver map-pack process worked in the Littleton Floor Coatings local SEO case study.',
      },
      {
        from: 'https://seolittleton.com/insights/ai-search-visibility-strategy.html',
        to: 'https://seolittleton.com/services/google-business-profile.html',
        anchor: 'Google Business Profile optimization',
        sentence: 'AI assistants rely heavily on consistent local entity data, which starts with clean Google Business Profile optimization.',
      },
    ],
    mentionPitches: [
      {
        targetUrl: 'https://www.designrush.com/agency/search-engine-optimization/colorado/littleton',
        site: 'DesignRush (Littleton SEO Directory)',
        type: 'Regional SEO directory (cited 4x by ChatGPT)',
        pitch: 'Claim/submit SEO Littleton (seolittleton.com) to the DesignRush Colorado/Littleton SEO directory with exact NAP, owner-operated positioning, and [NEED: starting monthly price + 2 client reviews].',
      },
      {
        targetUrl: 'https://www.topseos.com/best-local-seo-companies-in-littleton-colorado',
        site: 'TopSEOs (Best Local SEO Companies in Littleton)',
        type: 'Rankings list (cited 4x by ChatGPT, dominates Highlands Ranch/Littleton query)',
        pitch: 'Submit SEO Littleton (seolittleton.com) for evaluation on TopSEOs Littleton & Highlands Ranch local SEO rankings, highlighting the Littleton Floor Coatings case study and [NEED: verifiable client results].',
      },
      {
        targetUrl: 'https://clutch.co',
        site: 'Clutch & Expertise.com (Denver / Highlands Ranch)',
        type: 'Review directories (cited on Highlands Ranch query where SEO Littleton is currently 0/3)',
        pitch: 'Add Highlands Ranch and Centennial as explicit service areas on Clutch & Expertise profiles for SEO Littleton (seolittleton.com) and collect 3 verified South Denver client reviews.',
      },
    ],
  },
};

const DATA_SOURCES_CATALOG = [
  { provider: 'Google Search Console', endpoint: 'google-search-console/webmasters/v3/sites/.../searchAnalytics/query', category: 'SEO Baseline & Decay', auth: 'Connected Google OAuth (Own Key)', cost: 'Free ($0.00)', metrics: 'Clicks, Impressions, CTR, Avg Position, 90d Daily Trend, Brand vs Non-Brand, Striking Distance, 3m vs Prior 3m Decay' },
  { provider: 'Google Search Console', endpoint: 'google-search-console/v1/urlInspection/index:inspect', category: 'Technical Indexation', auth: 'Connected Google OAuth (Own Key)', cost: 'Free ($0.00)', metrics: 'Googlebot Verdict, Coverage State, Canonical Match, Last Crawl Time' },
  { provider: 'Google Analytics 4', endpoint: 'google-analytics/v1beta/properties/546071079:runReport', category: 'Attribution & AI Traffic', auth: 'Connected Google OAuth (Own Key)', cost: 'Free ($0.00)', metrics: '90d Sessions, Users, Engagement Rate, Page Views by Channel (including AI Assistant traffic)' },
  { provider: 'Google Business Profile', endpoint: 'google-business-profile/v1/accounts', category: 'Local Entity (GEO)', auth: 'Connected OAuth (Paused on Treg pending Google API review)', cost: 'Free ($0.00)', metrics: 'Auto-enables once Google API approval completes on Treg' },
  { provider: 'Moz Links API', endpoint: 'moz.web.url.metrics', category: 'Authority & Link Equity', auth: 'Treg Managed Key', cost: '$0.00667 / domain', metrics: 'Domain Authority (DA), Page Authority (PA), Spam Score, Linking Root Domains, External Links vs Market Peers' },
  { provider: 'Serpstat', endpoint: 'serpstat.google.keywords.ideas & volume', category: 'Keyword Intelligence', auth: 'Treg Managed Key', cost: '$0.0005 / keyword', metrics: 'US Monthly Search Volume, Keyword Difficulty (KD), CPC, Competition, Search Intent' },
  { provider: 'Serpstat', endpoint: 'serpstat.google.domain.overview & serpstat.web.backlinks.summary', category: 'Market Benchmarking', auth: 'Treg Managed Key', cost: '$0.0025 / domain', metrics: 'Estimated Organic Traffic, Visibility Score, Ranking Keywords, Referring Domains, Total Backlinks' },
  { provider: 'Crawl4AI (via Treg Router)', endpoint: 'treg.google.serp.organic -> crawl4ai.google.serp.organic', category: 'Live Google US SERPs', auth: 'Treg Routed', cost: '$0.00038 / SERP', metrics: 'Live Top-10 Google US Organic Results, Titles, Snippets, Competitor Frequency' },
  { provider: 'DataForSEO Labs', endpoint: 'dataforseo.google.domain.ranked_keywords', category: 'Competitor Gaps', auth: 'Treg Managed Key', cost: '~$0.012 / domain', metrics: 'Competitor Top-20 Ranking Keywords, Volume, KD, Ranking URLs' },
  { provider: 'DataForSEO Lighthouse', endpoint: 'dataforseo.x.on-page-lighthouse-live-json', category: 'Core Web Vitals', auth: 'Treg Managed Key', cost: '$0.0035 / audit', metrics: 'Mobile & Desktop Lighthouse v13.4 Scores (Perf, A11y, Best Practices, SEO) + LCP, CLS, FCP, TBT, SI, TTFB' },
  { provider: 'Cloro (ChatGPT Live)', endpoint: 'cloro.ai-search.chatgpt.scrape', category: 'AEO · ChatGPT US', auth: 'Treg Managed Key', cost: '$0.0028 / run', metrics: 'Live ChatGPT US Web-Search Answers (3 runs/prompt), Brand Mentions, Cited URLs & Brand Accuracy Check' },
  { provider: 'Cloro (Gemini Live)', endpoint: 'cloro.ai-search.gemini.scrape', category: 'AEO · Google Gemini', auth: 'Treg Managed Key', cost: '$0.0024 / run', metrics: 'Live Google Gemini US Answers, Brand Mentions & Cited Sources' },
  { provider: 'Cloro (Google AI Mode)', endpoint: 'cloro.google.serp.ai_mode', category: 'AEO · Google AI Mode', auth: 'Treg Managed Key', cost: '$0.0024 / run', metrics: 'Live Google AI Mode Answers, Citations & Source Domains' },
  { provider: 'DataForSEO (Perplexity)', endpoint: 'dataforseo.x.ai-optimization-perplexity-llm-responses-live', category: 'AEO · Perplexity Sonar', auth: 'Treg Managed Key', cost: '$0.0058 / run', metrics: 'Live Perplexity Sonar Web-Search Responses & Inline Source Annotations' },
  { provider: 'Serper Places API', endpoint: 'serper.google.serp.places', category: 'GEO · Google Maps Pack', auth: 'Treg Managed Key', cost: '$0.0010 / query', metrics: 'Live Google Maps Local Pack Rankings, Star Ratings, Review Counts, Categories & Addresses' },
  { provider: 'DataForSEO Backlinks', endpoint: 'dataforseo.x.backlinks-domain-intersection-live', category: 'Backlink Optimization', auth: 'Treg Managed Key', cost: '$0.0242 / call', metrics: 'Competitor Link Intersect — Referring Domains Linking to Rivals but NOT You' },
  { provider: 'SE Ranking Backlinks', endpoint: 'seranking.web.linking_domains.list & web.anchors.list', category: 'Backlink & Anchor Audit', auth: 'Treg Managed Key', cost: '$0.000179 / row', metrics: 'Your Referring Domains, Inlink Rank, Follow/Nofollow & Anchor Text Distribution' },
  { provider: 'DataForSEO (Claude 5.5)', endpoint: 'dataforseo.x.ai-optimization-claude-llm-responses-live', category: 'AEO · Claude Live Web', auth: 'Treg Managed Key', cost: '~$0.011–$0.045 / run', metrics: 'Live Anthropic Claude Sonnet 5.5 Web-Search Answers (Geo-Localized to Littleton for SEOlittleton)' },
  { provider: 'Crawl4AI Meta Ad Library', endpoint: 'crawl4ai.meta-ads.library.advertiser', category: 'GTM · Competitor Ad Spy', auth: 'Treg Managed Key', cost: '$0.00165 / advertiser', metrics: 'Live Active Facebook & Instagram Ads, Copy, CTAs & Formats of Direct Competitors' },
  { provider: 'Local Falcon', endpoint: 'localfalcon.google.maps.rank', category: 'GEO · 3x3 Map Heatmap', auth: 'Treg Managed Key', cost: '$0.0064 / coordinate', metrics: 'Neighborhood-Level 3x3 Google Maps Rank Grid Across Littleton, Highlands Ranch & Centennial' },
  { provider: 'Serper Reviews API', endpoint: 'serper.google.serp.reviews', category: 'GEO · Review Mining', auth: 'Treg Managed Key', cost: '$0.0010 / business', metrics: 'Live Customer Reviews of Local Map Pack Leaders for Positioning & FAQ Mining' },
  { provider: 'Tomba Email Finder', endpoint: 'tomba.companies.emails.list', category: 'GTM · Outreach Contacts', auth: 'Treg Managed Key', cost: '$0.0089 / domain', metrics: 'Verified Editor & Team Email Addresses for Step 12 AI-Cited Publication Outreach' },
  { provider: 'Serper Google Videos', endpoint: 'serper.google.serp.videos', category: 'Community · YouTube', auth: 'Treg Managed Key', cost: '$0.0010 / query', metrics: 'Top Ranking YouTube Videos for Buyer Prompts (Step 12 Video & Comment Opportunities)' },
];

function csvEscape(v) {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function buildRankedFixes(key, freeData, meteredData, enrichedData) {
  const fixes = [];
  const audits = freeData.step2_audit.pageAudits;
  const altCanon = audits.filter(p => (p.gscCoverageState || '').includes('Alternate page'));
  const notIndexed = audits.filter(p => p.gscVerdict !== 'PASS' && !(p.gscCoverageState || '').includes('Alternate page'));
  const zeroInlinks = freeData.step9_links.inlinks.filter(x => x.inlinks === 0);

  if (altCanon.length > 0) {
    fixes.push({
      priority: 'P0',
      category: 'Canonical / Internal Links',
      source: 'Google Search Console URL Inspection + Live HTML Crawl',
      title: `Fix extensionless vs .html URL split (${altCanon.length} top pages affected)`,
      evidence: `${altCanon.map(p => p.url.replace(freeData.site.origin, '')).join(', ')} return HTTP 200 and are marked "${altCanon[0].gscCoverageState}" in GSC while sitemap.xml uses .html URLs. Result: ${zeroInlinks.length} sitemap URLs show 0 matching internal links.`,
      action: 'Standardize internal nav/body links to match canonical URLs (either all .html or 301 redirect .html -> extensionless and update sitemap.xml + canonical tags).',
    });
  }

  if (notIndexed.length > 0) {
    fixes.push({
      priority: 'P0',
      category: 'Indexation',
      source: 'Google Search Console URL Inspection',
      title: `${notIndexed.length} inspected page(s) not indexed in Google`,
      evidence: notIndexed.map(p => `${p.url.replace(freeData.site.origin, '')}: ${p.gscCoverageState || p.gscVerdict}`).join('; '),
      action: 'Strengthen unique proof/copy, add 2–3 contextual internal links from indexed pages, and request indexing in Search Console.',
    });
  }

  if (key === 'seolittleton') {
    fixes.push({
      priority: 'P0',
      category: 'Cannibalization',
      source: 'Google Search Console Search Analytics',
      title: 'Resolve homepage vs /learn/ cannibalization on "littleton seo" & "seo littleton co"',
      evidence: 'GSC shows /learn/ ranking #6.4 for "littleton seo" (231 imps) and #7.0 for "seo littleton co" (123 imps), while /learn/how-much-does-local-seo-cost.html ranks #19.3 for "seo littleton" (249 imps) instead of the homepage.',
      action: 'Tighten homepage H1/title/internal anchors around "Littleton SEO", add prominent contextual links from /learn/ and the pricing guide back to /, and differentiate /learn/ title to "Local SEO Guides & Playbooks".',
    });

    fixes.push({
      priority: 'P0',
      category: 'GEO · Google Maps Reviews',
      source: 'Serper Google Places API (serper.google.serp.places)',
      title: 'Add 6–10 verified 5-star Google reviews to unlock Littleton Map Pack top 3',
      evidence: 'SEOlittleton.com ranks #3 in Google Maps for "google business profile optimization littleton" with 0 displayed reviews, while Map Pack leaders on "littleton seo" hold 6–49 5-star reviews (Be Found SEO: 6, Local Denver SEO: 6, Bluebird Branding: 49).',
      action: 'Send direct GBP review links to past/current clients (starting with Littleton Floor Coatings) to cross the 6-review threshold immediately.',
    });
  }

  // CWV / Lighthouse actionable check
  const mobLh = (enrichedData.lighthouse || []).find(l => l.device === 'mobile');
  const deskLh = (enrichedData.lighthouse || []).find(l => l.device === 'desktop');
  if (mobLh?.cwv?.lcp?.numericValue > 2500) {
    fixes.push({
      priority: 'P1',
      category: 'Core Web Vitals (LCP)',
      source: 'DataForSEO Lighthouse v13.4 (Mobile)',
      title: `Trim Mobile LCP from ${mobLh.cwv.lcp.displayValue} to under 2.5 s`,
      evidence: `Mobile Lighthouse Perf is ${mobLh.scores.performance}/100, but LCP is ${mobLh.cwv.lcp.displayValue} (Google "Good" threshold is <= 2.5 s). Desktop LCP is ${deskLh?.cwv?.lcp?.displayValue || 'fast'}.`,
      action: 'Preload the hero image (<link rel="preload" as="image" fetchpriority="high">) and verify WebP compression on the above-the-fold hero.',
    });
  }
  if (deskLh?.cwv?.cls?.numericValue > 0.1) {
    fixes.push({
      priority: 'P1',
      category: 'Core Web Vitals (CLS)',
      source: 'DataForSEO Lighthouse v13.4 (Desktop)',
      title: `Fix Desktop Cumulative Layout Shift (CLS ${deskLh.cwv.cls.displayValue} > 0.10)`,
      evidence: `Desktop Lighthouse Perf is ${deskLh.scores.performance}/100 with CLS ${deskLh.cwv.cls.displayValue} (Google "Good" threshold is <= 0.10). Mobile CLS is clean at ${mobLh?.cwv?.cls?.displayValue || '0.008'}.`,
      action: 'Reserve explicit width/height or aspect-ratio on desktop hero/header elements and preload display fonts with font-display: swap + fallback metrics.',
    });
  }

  // Moz DA / Authority Gap
  const selfMoz = (enrichedData.mozMetrics || []).find(m => m.isSelf);
  const compMoz = (enrichedData.mozMetrics || []).filter(m => !m.isSelf);
  if (selfMoz && compMoz.length) {
    const avgCompDa = Math.round(compMoz.reduce((s, m) => s + (m.da || 0), 0) / compMoz.length);
    fixes.push({
      priority: key === 'distropixel' ? 'P0' : 'P1',
      category: 'Authority & Link Equity (Moz)',
      source: 'Moz Links API (moz.web.url.metrics)',
      title: `Close Domain Authority gap: Your DA ${selfMoz.da} vs Market Peer Avg DA ${avgCompDa}`,
      evidence: `${freeData.site.domain} has DA ${selfMoz.da}, PA ${selfMoz.pa}, and ${selfMoz.linkingRootDomains} linking root domains vs market peers averaging DA ${avgCompDa}.`,
      action: 'Execute Step 12 off-site outreach on the exact directories & lists AI engines cite (Clutch, DesignRush, TopSEOs / Fifth Dimension / Reverbico) to earn high-authority referring domains.',
    });
  }

  // AI visibility gap
  const aiQs = meteredData.step5_ai_answers.questions;
  const zeroAiQs = aiQs.filter(q => q.brandNamedInRuns === 0);
  if (zeroAiQs.length > 0) {
    fixes.push({
      priority: key === 'distropixel' ? 'P0' : 'P1',
      category: '4-Engine AEO Visibility',
      source: 'Cloro (ChatGPT, Gemini, AI Mode) + DataForSEO (Perplexity)',
      title: `Missing in ${zeroAiQs.length} of ${aiQs.length} buyer questions in ChatGPT (plus Gemini/AI Mode gaps)`,
      evidence: `ChatGPT named ${aiQs.reduce((a, q) => a + q.brandNamedInRuns, 0)}/${aiQs.reduce((a, q) => a + q.runsCompleted, 0)} runs. Zero mentions on: "${zeroAiQs[0].question.slice(0, 75)}..."`,
      action: 'Earn mentions on top-cited third-party directories/lists (Step 12) and publish dedicated, proof-backed service pages targeting the missed buyer questions.',
    });
  }

  // Missing author signals on content pages
  const missingAuthor = audits.filter(p => p.html && !p.html.hasAuthorSignal && /insights|learn|work|case-studies/i.test(p.url));
  if (missingAuthor.length > 0) {
    fixes.push({
      priority: 'P1',
      category: 'E-E-A-T / Authorship',
      source: 'Live HTML Crawl',
      title: `Add explicit author bylines & schema on ${missingAuthor.length} editorial/case-study page(s)`,
      evidence: `No author byline or structured author signal detected on: ${missingAuthor.slice(0, 3).map(p => p.url.replace(freeData.site.origin, '')).join(', ')}`,
      action: 'Add a visible author bio ("Written by Zach Bailey...") linking to the About/Author page on every article and case study.',
    });
  }

  return fixes.slice(0, 10);
}

const dashboardData = {
  generatedAt: new Date().toISOString(),
  tregCostSummary: {
    startingBalanceUsd: 1.00,
    endingBalanceUsd: 0.2016,
    totalSpentUsd: 0.7984,
    gscCallsCostUsd: 0,
    meteredBreakdown: [
      { step: 'Steps 1, 2, 8, 9 (GSC + GA4 + Live HTML Crawl)', costUsd: 0.00, notes: 'Free via connected Google OAuth (GSC + GA4)' },
      { step: 'Step 3 (Serpstat Ideas + Volume + Crawl4AI SERPs)', costUsd: 0.056, notes: '80+ keywords, volume/KD/CPC/intent, 12 live US SERPs' },
      { step: 'Step 4 (DataForSEO Competitor Ranked Keywords)', costUsd: 0.059, notes: 'Top 3 organic competitors per site (pos 1–20)' },
      { step: 'Step 5A (Cloro Live ChatGPT US — 36 runs)', costUsd: 0.100, notes: '5 buyer Qs × 3 runs + 3 brand checks per site' },
      { step: 'Step 5B (Gemini + Google AI Mode + Perplexity Sonar)', costUsd: 0.083, notes: '26 live cross-engine AEO checks across 3 AI engines' },
      { step: 'Step 5C (Claude Sonnet 5.5 Live Web — 6 runs)', costUsd: 0.227, notes: '5th AI engine (geo-localized to Littleton for SEOlittleton)' },
      { step: 'Authority, Backlink Intersect & Anchors (Moz + Serpstat + DataForSEO + SE Ranking)', costUsd: 0.163, notes: '10 domains Moz/Serpstat + 50 intersect gaps + anchor audit' },
      { step: 'Technical CWV & Local GEO (Lighthouse + Serper Maps/Reviews + Local Falcon 3×3)', costUsd: 0.080, notes: '4 Lighthouse audits + 9-pt Local Falcon grid + 15 competitor reviews' },
      { step: 'GTM Ad Spy, Outreach Emails & Community Monitor (Meta Ads + Tomba + Reddit/YouTube)', costUsd: 0.030, notes: '24 live competitor Meta ads + verified emails + 16 Reddit + 16 YouTube' },
    ],
  },
  dataSourcesCatalog: DATA_SOURCES_CATALOG,
  sites: {},
};

for (const key of ['distropixel', 'seolittleton']) {
  const meta = SITE_META[key];
  const dataDir = path.join(WORKSPACE, 'data', key);
  const reportDir = path.join(WORKSPACE, 'reports', key);
  fs.mkdirSync(reportDir, { recursive: true });

  const freeData = JSON.parse(fs.readFileSync(path.join(dataDir, 'free-data.json'), 'utf8'));
  const meteredData = JSON.parse(fs.readFileSync(path.join(dataDir, 'metered-data.json'), 'utf8'));
  const enrichedData = JSON.parse(fs.readFileSync(path.join(dataDir, 'enriched-data.json'), 'utf8'));
  const v2Data = fs.existsSync(path.join(dataDir, 'v2-data.json'))
    ? JSON.parse(fs.readFileSync(path.join(dataDir, 'v2-data.json'), 'utf8'))
    : { backlinks: { intersect: [], refDomains: [], anchors: [] }, claudeRuns: [], metaAds: [], geoGrid: [], competitorReviews: [], outreachContacts: [], communityMonitor: { redditThreads: [], youtubeVideos: [] } };

  const relevantGaps = meteredData.step4_competitors.gaps
    .filter(g => meta.relevantGapRegex.test(g.keyword))
    .slice(0, 30);
  const rankedFixes = buildRankedFixes(key, freeData, meteredData, enrichedData);

  // Merge Market Peer Benchmark Table (Moz + Serpstat Domain Overview + Serpstat Backlinks)
  const marketBenchmarks = (enrichedData.mozMetrics || []).map(m => {
    const domOv = (enrichedData.domainOverview || []).find(d => d.domain === m.domain) || {};
    const bl = (enrichedData.backlinkSummary || []).find(b => b.domain === m.domain) || {};
    return {
      domain: m.domain,
      isSelf: m.isSelf,
      mozDa: m.da,
      mozPa: m.pa,
      mozSpamScore: m.spamScore,
      mozLinkingRootDomains: m.linkingRootDomains,
      mozExternalLinks: m.externalLinks,
      serpstatTraffic: domOv.estTraffic ?? null,
      serpstatKeywords: domOv.organicKeywords ?? null,
      serpstatVisibility: domOv.visibility ?? null,
      serpstatRefDomains: bl.referringDomains ?? null,
      serpstatBacklinks: bl.totalBacklinks ?? null,
    };
  });

  // Build 5-Engine AI Matrix per buyer question (ChatGPT, Gemini, Google AI Mode, Perplexity, Claude)
  const chatgptQs = meteredData.step5_ai_answers.questions;
  const geminiQs = enrichedData.multiEngineAi?.gemini || [];
  const aiModeQs = enrichedData.multiEngineAi?.googleAiMode || [];
  const perpQs = enrichedData.multiEngineAi?.perplexity || [];
  const claudeQs = v2Data.claudeRuns || [];

  const fourEngineMatrix = chatgptQs.map((cq, idx) => {
    const g = geminiQs[idx] || null;
    const am = aiModeQs[idx] || null;
    const px = perpQs[idx] || null;
    const cl = claudeQs[idx] || null;
    return {
      question: cq.question,
      chatgpt: { named: cq.brandNamedInRuns, cited: cq.siteCitedInRuns, total: cq.runsCompleted, topDomains: [...new Set(cq.sources.map(s => s.domain))].slice(0, 5), sampleAnswer: cq.sampleAnswer },
      gemini: g ? { named: g.brandNamed ? 1 : 0, cited: g.siteCited ? 1 : 0, total: g.ok ? 1 : 0, topDomains: g.topDomains, excerpt: g.excerpt } : null,
      googleAiMode: am ? { named: am.brandNamed ? 1 : 0, cited: am.siteCited ? 1 : 0, total: am.ok ? 1 : 0, topDomains: am.topDomains, excerpt: am.excerpt } : null,
      perplexity: px ? { named: px.brandNamed ? 1 : 0, cited: px.siteCited ? 1 : 0, total: px.ok ? 1 : 0, topDomains: px.topDomains, excerpt: px.excerpt } : null,
      claude: cl ? { named: cl.brandNamed ? 1 : 0, cited: cl.siteCited ? 1 : 0, total: cl.ok ? 1 : 0, topDomains: cl.topDomains, excerpt: cl.excerpt } : null,
    };
  });

  const engineTotals = {
    chatgpt: {
      named: chatgptQs.reduce((s, q) => s + q.brandNamedInRuns, 0),
      cited: chatgptQs.reduce((s, q) => s + q.siteCitedInRuns, 0),
      total: chatgptQs.reduce((s, q) => s + q.runsCompleted, 0),
      source: 'cloro.ai-search.chatgpt.scrape',
    },
    gemini: {
      named: geminiQs.filter(q => q.brandNamed).length,
      cited: geminiQs.filter(q => q.siteCited).length,
      total: geminiQs.filter(q => q.ok).length,
      source: 'cloro.ai-search.gemini.scrape',
    },
    googleAiMode: {
      named: aiModeQs.filter(q => q.brandNamed).length,
      cited: aiModeQs.filter(q => q.siteCited).length,
      total: aiModeQs.filter(q => q.ok).length,
      source: 'cloro.google.serp.ai_mode',
    },
    perplexity: {
      named: perpQs.filter(q => q.brandNamed).length,
      cited: perpQs.filter(q => q.siteCited).length,
      total: perpQs.filter(q => q.ok).length,
      source: 'dataforseo.x.ai-optimization-perplexity-llm-responses-live',
    },
    claude: {
      named: claudeQs.filter(q => q.brandNamed).length,
      cited: claudeQs.filter(q => q.siteCited).length,
      total: claudeQs.filter(q => q.ok).length,
      source: 'dataforseo.x.ai-optimization-claude-llm-responses-live',
    },
  };

  // Write V2 markdown report
  const v2Md = [
    `# V2 Deep Intelligence — Backlinks, Claude AEO, Ad Spy, Geo-Grid, Outreach & Community — ${meta.domain}`,
    `Collected: ${v2Data.collectedAt}`,
    '',
    '## 1. Competitor Backlink Intersect (`dataforseo.x.backlinks-domain-intersection-live`)',
    '| Referring Domain | Rank | Competitors Linked | Total Comp Links |',
    '|---|---:|---|---:|',
    ...(v2Data.backlinks?.intersect || []).slice(0, 15).map(b => `| ${b.referringDomain} | ${b.rank ?? '—'} | ${b.competitorsLinked.join(', ')} | ${b.totalCompBacklinks} |`),
    '',
    '## 2. Your Anchor Text Distribution (`seranking.web.anchors.list`)',
    '| Anchor | Backlinks | Ref Domains | Dofollow | Nofollow |',
    '|---|---:|---:|---:|---:|',
    ...(v2Data.backlinks?.anchors || []).map(a => `| ${a.anchor} | ${a.backlinks} | ${a.refdomains} | ${a.dofollow} | ${a.nofollow} |`),
    '',
    '## 3. Claude Sonnet 5.5 Live Web-Search (`dataforseo.x.ai-optimization-claude-llm-responses-live`)',
    ...claudeQs.map(c => `- **${c.prompt}** → Named: ${c.brandNamed}, Cited: ${c.siteCited} | Domains: ${(c.topDomains || []).join(', ')}`),
    '',
    '## 4. Verified Outreach Contacts (`tomba.companies.emails.list`)',
    ...(v2Data.outreachContacts || []).map(o => `- **${o.domain}** (${o.totalFound || 0} found): ${(o.emails || []).map(e => `${e.email} (${e.name})`).join(', ') || 'None'}`),
    '',
    '## 5. Step 12 Community Monitor (Reddit & YouTube)',
    '### Reddit Threads',
    ...(v2Data.communityMonitor?.redditThreads || []).map(r => `- [${r.subreddit}] **${r.title}** — ${r.url}`),
    '### YouTube Videos',
    ...(v2Data.communityMonitor?.youtubeVideos || []).map(v => `- [${v.channel}] **${v.title}** — ${v.url}`),
  ].join('\n') + '\n';
  fs.writeFileSync(path.join(reportDir, 'v2-backlinks-gtm-community.md'), v2Md);

  // Save enriched markdown report for this site
  const authReportMd = [
    `# Authority, 4-Engine AEO, Core Web Vitals & Market Benchmarks — ${meta.domain}`,
    `Collected: ${enrichedData.collectedAt} via Treg CLI v1.1.1`,
    '',
    '## 1. Moz Authority & Serpstat Market Peer Benchmarks',
    'Sources: `moz.web.url.metrics`, `serpstat.google.domain.overview`, `serpstat.web.backlinks.summary`',
    '| Domain | Moz DA | Moz PA | Spam Score | Moz Linking RDs | Serpstat Est. Traffic | Serpstat Organic KWs | Serpstat Ref Domains |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...marketBenchmarks.map(r => `| ${r.isSelf ? `**${r.domain} (YOU)**` : r.domain} | ${r.mozDa ?? '—'} | ${r.mozPa ?? '—'} | ${r.mozSpamScore === -1 ? 'Clean (-1)' : (r.mozSpamScore ?? '—')} | ${r.mozLinkingRootDomains ?? '—'} | ${r.serpstatTraffic ?? '—'} | ${r.serpstatKeywords ?? '—'} | ${r.serpstatRefDomains ?? '—'} |`),
    '',
    '## 2. 4-Engine AI Search Visibility (AEO / GEO)',
    `- **ChatGPT US** (\`cloro.ai-search.chatgpt.scrape\`): ${engineTotals.chatgpt.named}/${engineTotals.chatgpt.total} named · ${engineTotals.chatgpt.cited}/${engineTotals.chatgpt.total} cited`,
    `- **Google Gemini** (\`cloro.ai-search.gemini.scrape\`): ${engineTotals.gemini.named}/${engineTotals.gemini.total} named · ${engineTotals.gemini.cited}/${engineTotals.gemini.total} cited`,
    `- **Google AI Mode** (\`cloro.google.serp.ai_mode\`): ${engineTotals.googleAiMode.named}/${engineTotals.googleAiMode.total} named · ${engineTotals.googleAiMode.cited}/${engineTotals.googleAiMode.total} cited`,
    `- **Perplexity Sonar** (\`dataforseo.x.ai-optimization-perplexity-llm-responses-live\`): ${engineTotals.perplexity.named}/${engineTotals.perplexity.total} named · ${engineTotals.perplexity.cited}/${engineTotals.perplexity.total} cited`,
    '',
    '## 3. Google Lighthouse & Core Web Vitals (`dataforseo.x.on-page-lighthouse-live-json`)',
    '| Device | Perf | A11y | Best Practices | SEO | LCP | CLS | FCP | TBT | Speed Index |',
    '|---|---:|---:|---:|---:|---|---|---|---|---|',
    ...(enrichedData.lighthouse || []).map(l => `| ${l.device} | ${l.scores?.performance ?? '—'} | ${l.scores?.accessibility ?? '—'} | ${l.scores?.bestPractices ?? '—'} | ${l.scores?.seo ?? '—'} | ${l.cwv?.lcp?.displayValue || '—'} | ${l.cwv?.cls?.displayValue || '—'} | ${l.cwv?.fcp?.displayValue || '—'} | ${l.cwv?.tbt?.displayValue || '—'} | ${l.cwv?.si?.displayValue || '—'} |`),
    '',
    ...(enrichedData.localPack?.length ? [
      '## 4. Google Maps Local Pack GEO (`serper.google.serp.places`)',
      ...enrichedData.localPack.map(lp => `- **${lp.query}** (${lp.location}) — Your Rank: **${lp.myRank ? `#${lp.myRank}` : 'Not in top 10'}** · Top 3: ${lp.places.slice(0, 3).map(p => `${p.title} (${p.rating ?? 'no'}★ / ${p.ratingCount ?? 0} reviews)`).join(', ')}`),
      '',
    ] : []),
    ...(enrichedData.ga4?.channels?.length ? [
      `## 5. Google Analytics 4 Channel Attribution (\`google-analytics/v1beta/properties/${enrichedData.ga4.propertyId}:runReport\`)`,
      '| Channel | Sessions | Users | Engagement Rate | Page Views |',
      '|---|---:|---:|---:|---:|',
      ...enrichedData.ga4.channels.map(c => `| ${c.channel} | ${c.sessions} | ${c.users} | ${(c.engagementRate * 100).toFixed(1)}% | ${c.pageViews} |`),
      '',
    ] : []),
  ].join('\n');
  fs.writeFileSync(path.join(reportDir, 'authority-aeo-geo.md'), authReportMd);

  const b = freeData.step1_baseline;
  const a = freeData.step2_audit;
  const ai = meteredData.step5_ai_answers;
  const selfMoz = marketBenchmarks.find(m => m.isSelf) || {};
  const mobLh = (enrichedData.lighthouse || []).find(l => l.device === 'mobile') || {};

  dashboardData.sites[key] = {
    meta,
    windows: freeData.windows,
    kpis: {
      clicks: b.totals.clicks,
      priorClicks: b.priorTotals.clicks,
      impressions: b.totals.impressions,
      priorImpressions: b.priorTotals.impressions,
      ctr: b.totals.ctr,
      priorCtr: b.priorTotals.ctr,
      position: b.totals.position,
      priorPosition: b.priorTotals.position,
      indexedTop10: a.pageAudits.filter(p => p.gscVerdict === 'PASS').length,
      inspectedCount: a.pageAudits.length,
      sitemapCount: a.sitemapCount,
      striking100Count: b.striking100.length,
      strikingAllCount: b.strikingAll.length,
      mozDa: selfMoz.mozDa ?? null,
      mozPa: selfMoz.mozPa ?? null,
      mozSpamScore: selfMoz.mozSpamScore ?? null,
      mozLinkingRootDomains: selfMoz.mozLinkingRootDomains ?? null,
      mobilePerf: mobLh.scores?.performance ?? null,
      mobileLcp: mobLh.cwv?.lcp?.displayValue || null,
      aiNamedRuns: engineTotals.chatgpt.named,
      aiCitedRuns: engineTotals.chatgpt.cited,
      aiTotalRuns: engineTotals.chatgpt.total,
      aiSovPct: engineTotals.chatgpt.total ? Math.round((engineTotals.chatgpt.named / engineTotals.chatgpt.total) * 100) : 0,
      allEnginesNamed: engineTotals.chatgpt.named + engineTotals.gemini.named + engineTotals.googleAiMode.named + engineTotals.perplexity.named + engineTotals.claude.named,
      allEnginesTotal: engineTotals.chatgpt.total + engineTotals.gemini.total + engineTotals.googleAiMode.total + engineTotals.perplexity.total + engineTotals.claude.total,
      brandAccuracyRuns: ai.brandChecks.filter(x => x.brandNamed).length,
      brandAccuracyTotal: ai.brandChecks.length,
    },
    step1: b,
    step2: {
      robotsTxt: a.robotsTxt,
      bots: a.bots,
      sitemapCount: a.sitemapCount,
      gscSitemaps: a.gscSitemaps,
      aboutPages: a.aboutPages,
      brokenCount: a.brokenCrawledPages.length,
      pageAudits: a.pageAudits.map(p => ({
        url: p.url,
        path: p.url.replace(freeData.site.origin, '') || '/',
        httpStatus: p.httpStatus,
        gscVerdict: p.gscVerdict,
        gscCoverageState: p.gscCoverageState,
        gscLastCrawlTime: p.gscLastCrawlTime,
        clickDepth: a.clickDepth[p.url] ?? null,
        title: p.html?.title || null,
        h1: p.html?.h1s?.[0] || null,
        canonical: p.html?.canonical || null,
        hasNoindex: p.html?.hasNoindex || false,
        hasNosnippet: (p.html?.hasNosnippet || p.html?.hasDataNosnippet) || false,
        hasAuthorSignal: p.html?.hasAuthorSignal || false,
        wordCount: p.html?.wordCount || 0,
      })),
      rankedFixes,
    },
    step3: {
      provider: meteredData.step3_keywords.provider,
      keywords: meteredData.step3_keywords.keywords.slice(0, 40),
      serps: meteredData.step3_keywords.serps,
    },
    step4: {
      topCompetitors: meteredData.step4_competitors.topCompetitors,
      gaps: relevantGaps,
      marketBenchmarks,
    },
    step5: {
      provider: '5-Engine Live AEO Suite (ChatGPT, Gemini, AI Mode, Perplexity, Claude 5.5)',
      engineTotals,
      fourEngineMatrix,
      questions: ai.questions.map(q => ({
        question: q.question,
        runsCompleted: q.runsCompleted,
        brandNamedInRuns: q.brandNamedInRuns,
        siteCitedInRuns: q.siteCitedInRuns,
        topDomains: [...new Set(q.sources.map(s => s.domain))].slice(0, 6),
        sampleAnswer: q.sampleAnswer,
      })),
      topCitedPages: ai.topCitedPages,
      brandChecks: ai.brandChecks,
    },
    step6: meta.topBrief,
    step8: freeData.step8_refresh.decayingPages,
    step9: {
      inlinks: freeData.step9_links.inlinks,
      suggestions: meta.internalLinkSuggestions,
    },
    step12: meta.mentionPitches,
    enriched: {
      lighthouse: enrichedData.lighthouse || [],
      localPack: enrichedData.localPack || [],
      ga4: enrichedData.ga4 || null,
      gbpStatus: enrichedData.gbpStatus || null,
      v2: v2Data,
    },
  };
}

// Write top-level DATA-SOURCES.md
fs.writeFileSync(path.join(WORKSPACE, 'reports', 'DATA-SOURCES.md'), [
  '# Treg Data Sources, Endpoints & Cost Provenance',
  `Generated: ${dashboardData.generatedAt} · Total Metered Treg Spend: $${dashboardData.tregCostSummary.totalSpentUsd.toFixed(4)} ($${dashboardData.tregCostSummary.endingBalanceUsd.toFixed(4)} remaining of $1.00 credit)`,
  '',
  '| Provider | Treg Endpoint ID | Category | Auth | Cost | Metrics Provided |',
  '|---|---|---|---|---|---|',
  ...DATA_SOURCES_CATALOG.map(s => `| ${s.provider} | \`${s.endpoint}\` | ${s.category} | ${s.auth} | ${s.cost} | ${s.metrics} |`),
].join('\n') + '\n');

fs.writeFileSync(
  path.join(WORKSPACE, 'dashboard', 'data.js'),
  `window.SEO_DASHBOARD_DATA = ${JSON.stringify(dashboardData, null, 2)};\n`
);
console.log('Rebuilt enriched reports + DATA-SOURCES.md + dashboard/data.js!');
