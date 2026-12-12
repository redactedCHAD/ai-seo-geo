import {fileURLToPath} from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';

const execFileAsync = promisify(execFile);
const WORKSPACE = path.resolve(process.env.AUDIT_WORKSPACE || fileURLToPath(new URL('..', import.meta.url)));

const EXCLUDED_HOSTS = new Set([
  'google.com', 'www.google.com', 'youtube.com', 'www.youtube.com', 'reddit.com', 'www.reddit.com',
  'linkedin.com', 'www.linkedin.com', 'wikipedia.org', 'en.wikipedia.org', 'facebook.com', 'www.facebook.com',
  'instagram.com', 'www.instagram.com', 'x.com', 'twitter.com', 'yelp.com', 'www.yelp.com',
  'clutch.co', 'upcity.com', 'designrush.com', 'www.designrush.com', 'sortlist.com', 'goodfirms.co',
  'www.goodfirms.co', 'expertise.com', 'www.expertise.com', 'bbb.org', 'www.bbb.org',
  'mapquest.com', 'www.mapquest.com', 'yellowpages.com', 'www.yellowpages.com', 'bark.com', 'www.bark.com',
  'thumbtack.com', 'www.thumbtack.com', 'semrush.com', 'www.semrush.com', 'ahrefs.com', 'moz.com',
  'forbes.com', 'www.forbes.com', 'shopify.com', 'www.shopify.com', 'hubspot.com', 'blog.hubspot.com',
]);

const SITE_CONFIGS = [
  {
    key: 'distropixel',
    brand: 'DistroPixel',
    domain: 'distropixel.com',
    brandMatchers: ['distropixel', 'distro pixel'],
    ideaSeeds: ['performance creative agency', 'meta ads agency'],
    volumeSeeds: [
      'performance creative agency',
      'meta ads creative agency',
      'paid social creative agency',
      'short form video ad agency',
      'paid media agency',
      'digital media agency',
      'conversion rate optimization agency',
      'meta ads agency',
      'facebook ad creative agency',
      'ugc ad agency',
      'landing page optimization agency',
      'paid social agency',
      'ecommerce creative agency',
      'video ad production agency',
      'marketing measurement agency',
    ],
    serpKeywords: [
      'performance creative agency',
      'meta ads creative agency',
      'paid social creative agency',
      'short form video ad agency',
      'paid media agency',
      'digital media agency',
    ],
    buyerQuestions: [
      'What are the best creative agencies for Meta ads and short-form video production for growth-stage brands?',
      'Who builds high-converting paid social creative and landing pages together as one connected system?',
      'How do I choose a performance creative agency for Meta ad campaigns?',
      'What is the best boutique digital media agency for paid ads, short-form video, and conversion web design?',
      'How much does a paid social creative and media buying agency typically cost?',
    ],
    brandPrompt: 'What is DistroPixel (distropixel.com) and who is it for?',
  },
  {
    key: 'seolittleton',
    brand: 'SEO Littleton',
    domain: 'seolittleton.com',
    brandMatchers: ['seolittleton', 'seo littleton'],
    ideaSeeds: ['local seo services', 'google business profile optimization'],
    volumeSeeds: [
      'littleton seo',
      'seo littleton',
      'seo littleton co',
      'local seo company littleton co',
      'seo company littleton co',
      'denver local seo',
      'local seo denver',
      'seo highlands ranch',
      'seo centennial',
      'how much does local seo cost',
      'local seo pricing',
      'google business profile optimization',
      'local seo services for contractors',
      'local citations service',
      'answer engine optimization for local business',
    ],
    serpKeywords: [
      'littleton seo',
      'local seo company littleton co',
      'seo highlands ranch co',
      'google business profile optimization service',
      'how much does local seo cost',
      'local seo denver',
    ],
    buyerQuestions: [
      'Who are the best local SEO companies in Littleton, Colorado for home service businesses?',
      'How much does local SEO cost in Littleton and Denver, Colorado?',
      'Which agency should I hire for Google Business Profile optimization in Littleton, CO?',
      'What are the best SEO agencies near Highlands Ranch and Littleton, Colorado?',
      'How can a local service business in Littleton, CO get recommended by ChatGPT and Google AI Overviews?',
    ],
    brandPrompt: 'What is SEO Littleton (seolittleton.com) and who is it for?',
  },
];

async function tregCall(toolId, { method = 'POST', data = null, headers = {} } = {}) {
  const args = ['call', toolId, '--method', method];
  for (const [k, v] of Object.entries(headers)) {
    args.push('--header', `${k}: ${v}`);
  }
  if (data !== null) {
    args.push('--data', JSON.stringify(data));
  }
  const { stdout } = await execFileAsync(process.env.TREG_CLI || 'treg', args, {
    encoding: 'utf8',
    maxBuffer: 25 * 1024 * 1024,
  });
  return JSON.parse(stdout);
}

async function tregBalance() {
  const { stdout } = await execFileAsync(process.env.TREG_CLI || 'treg', ['balance'], { encoding: 'utf8' });
  return stdout.trim();
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function extractDomain(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

async function collectForSite(cfg) {
  console.log(`\n========== METERED COLLECTION: ${cfg.domain} ==========`);
  const outDir = path.join(WORKSPACE, 'data', cfg.key);
  const freeData = JSON.parse(fs.readFileSync(path.join(outDir, 'free-data.json'), 'utf8'));

  // --- STEP 3: Keyword Ideas + Volume (Serpstat) ---
  const kwMap = new Map();

  for (const seed of cfg.ideaSeeds) {
    try {
      const res = await tregCall('serpstat.google.keywords.ideas', {
        data: {
          method: 'SerpstatKeywordProcedure.getRelatedKeywords',
          id: '1',
          params: { keyword: seed, se: 'g_us', size: 20, withIntents: true },
        },
      });
      const rows = res?.result?.data || [];
      for (const r of rows) {
        kwMap.set(r.keyword.toLowerCase(), {
          keyword: r.keyword,
          volume: r.region_queries_count ?? null,
          difficulty: r.difficulty ?? null,
          cpc: r.cost ?? null,
          competition: r.concurrency ?? null,
          intents: r.intents || [],
          provider: 'Serpstat',
          source: `ideas:${seed}`,
        });
      }
      console.log(`  Serpstat ideas(${seed}): ${rows.length} rows`);
    } catch (e) {
      console.error(`  Serpstat ideas(${seed}) error:`, e.message);
    }
  }

  // Combine striking distance + explicit volume seeds
  const gscStrikingKws = (freeData.step1_baseline.strikingAll || []).slice(0, 10).map(s => s.query);
  const volumeList = [...new Set([...cfg.volumeSeeds, ...gscStrikingKws])].slice(0, 25);
  try {
    const res = await tregCall('serpstat.google.keywords.volume', {
      data: {
        method: 'SerpstatKeywordProcedure.getKeywordsInfo',
        id: '1',
        params: { keywords: volumeList, se: 'g_us', withIntents: true },
      },
    });
    const rows = res?.result?.data || [];
    for (const r of rows) {
      kwMap.set(r.keyword.toLowerCase(), {
        keyword: r.keyword,
        volume: r.region_queries_count ?? null,
        difficulty: r.difficulty ?? null,
        cpc: r.cost ?? null,
        competition: r.concurrency ?? null,
        intents: r.intents || [],
        provider: 'Serpstat',
        source: 'volume_batch',
      });
    }
    console.log(`  Serpstat volume batch (${volumeList.length} requested): ${rows.length} found`);
  } catch (e) {
    console.error(`  Serpstat volume error:`, e.message);
  }

  // Attach our GSC ranking page if present
  const gscMap = new Map();
  for (const r of (freeData.step1_baseline.strikingAll || [])) {
    gscMap.set(r.query.toLowerCase(), { page: r.page, position: r.position, impressions: r.impressions });
  }
  for (const r of (freeData.step1_baseline.topQueries || [])) {
    if (!gscMap.has(r.query.toLowerCase())) {
      gscMap.set(r.query.toLowerCase(), { page: null, position: r.position, impressions: r.impressions });
    }
  }

  const keywords = [...kwMap.values()]
    .map(k => ({
      ...k,
      myRank: gscMap.get(k.keyword.toLowerCase()) || null,
    }))
    .sort((a, b) => (b.volume || 0) - (a.volume || 0));

  // --- STEP 3B: Live Google US SERPs ---
  const serps = await mapLimit(cfg.serpKeywords, 3, async (kw) => {
    try {
      const res = await tregCall('treg.google.serp.organic', {
        headers: { 'X-Treg-Route-Max-Cost': '0.01' },
        data: { q: kw, country: 'us', language: 'en', limit: 10 },
      });
      const items = (res?.output?.results || []).slice(0, 10).map((r, i) => ({
        position: r.position || i + 1,
        title: r.title || '',
        url: r.url || r.link || '',
        domain: extractDomain(r.url || r.link || ''),
        snippet: r.snippet || r.description || '',
      }));
      const myPos = items.find(x => x.domain.includes(cfg.domain))?.position || null;
      console.log(`  SERP(${kw}): ${items.length} results via ${res?._treg?.served_by || 'unknown'} | myPos=${myPos}`);
      return {
        keyword: kw,
        servedBy: res?._treg?.served_by || 'unknown',
        chargedMicro: res?._treg?.charged_micro || 0,
        myPosition: myPos,
        results: items,
      };
    } catch (e) {
      console.error(`  SERP(${kw}) error:`, e.message);
      return { keyword: kw, error: e.message, results: [] };
    }
  });

  // --- STEP 4: Competitors & Keyword Gaps ---
  const domainCounts = new Map();
  for (const s of serps) {
    for (const r of s.results) {
      const d = r.domain.replace(/^www\./, '');
      if (!d || d.includes(cfg.domain) || EXCLUDED_HOSTS.has(r.domain) || EXCLUDED_HOSTS.has(d)) continue;
      domainCounts.set(d, (domainCounts.get(d) || 0) + 1);
    }
  }
  const topCompetitors = [...domainCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([domain, appearances]) => ({ domain, appearances }));

  console.log(`  Top organic competitors:`, topCompetitors.map(c => `${c.domain}(${c.appearances})`).join(', '));

  const competitorGaps = [];
  for (const comp of topCompetitors.slice(0, 3)) {
    try {
      const res = await tregCall('dataforseo.google.domain.ranked_keywords', {
        data: [{
          target: comp.domain,
          location_code: 2840,
          language_code: 'en',
          limit: 25,
          filters: [['ranked_serp_element.serp_item.rank_group', '<=', 20]],
          order_by: ['keyword_data.keyword_info.search_volume,desc'],
        }],
      });
      const items = res?.tasks?.[0]?.result?.[0]?.items || [];
      const totalCount = res?.tasks?.[0]?.result?.[0]?.total_count || 0;
      console.log(`  DataForSEO ranked_keywords(${comp.domain}): ${items.length} returned (total=${totalCount})`);
      for (const it of items) {
        const kw = it?.keyword_data?.keyword;
        const vol = it?.keyword_data?.keyword_info?.search_volume ?? null;
        const cpc = it?.keyword_data?.keyword_info?.cpc ?? null;
        const diff = it?.keyword_data?.keyword_properties?.keyword_difficulty ?? null;
        const pos = it?.ranked_serp_element?.serp_item?.rank_group ?? null;
        const url = it?.ranked_serp_element?.serp_item?.url ?? '';
        if (kw && !gscMap.has(kw.toLowerCase())) {
          competitorGaps.push({
            keyword: kw,
            volume: vol,
            difficulty: diff,
            cpc,
            competitor: comp.domain,
            competitorPosition: pos,
            competitorPage: url,
          });
        }
      }
    } catch (e) {
      console.error(`  DataForSEO(${comp.domain}) error:`, e.message);
    }
  }

  // --- STEP 5: ChatGPT Live Web-Search AI Answers (5 questions x 3 runs + 3 brand runs) ---
  const jobs = [];
  for (let qi = 0; qi < cfg.buyerQuestions.length; qi++) {
    for (let run = 1; run <= 3; run++) {
      jobs.push({
        type: 'buyer',
        qIndex: qi,
        run,
        prompt: cfg.buyerQuestions[qi],
        includeSearches: run === 1,
      });
    }
  }
  for (let run = 1; run <= 3; run++) {
    jobs.push({
      type: 'brand',
      qIndex: -1,
      run,
      prompt: cfg.brandPrompt,
      includeSearches: false,
    });
  }

  console.log(`  Running ${jobs.length} live ChatGPT web-search checks via cloro...`);
  const rawAiRuns = await mapLimit(jobs, 4, async (job) => {
    try {
      const res = await tregCall('cloro.ai-search.chatgpt.scrape', {
        data: {
          prompt: job.prompt,
          country: 'US',
          include: job.includeSearches ? { searchQueries: true } : {},
        },
      });
      const r = res?.result || {};
      const text = r.text || '';
      const lower = text.toLowerCase();
      const brandNamed = cfg.brandMatchers.some(m => lower.includes(m)) || lower.includes(cfg.domain);
      const sources = (r.sources || []).map(s => ({
        label: s.label || '',
        url: (s.url || '').replace(/\?utm_source=chatgpt\.com$/, ''),
        domain: extractDomain(s.url || ''),
      }));
      const siteCited = sources.some(s => s.domain.includes(cfg.domain));
      const entities = (r.entities || []).map(e => typeof e === 'string' ? e : (e.name || e.label || JSON.stringify(e)));
      const searchQueries = r.searchQueries || [];
      return {
        ...job,
        ok: true,
        brandNamed,
        siteCited,
        text: text.slice(0, 2200),
        sources,
        entities,
        searchQueries,
      };
    } catch (e) {
      console.error(`  Cloro error (${job.type} q${job.qIndex} r${job.run}):`, e.message);
      return { ...job, ok: false, error: e.message, brandNamed: false, siteCited: false, sources: [], entities: [], searchQueries: [] };
    }
  });

  // Aggregate Step 5
  const questionSummaries = cfg.buyerQuestions.map((q, qi) => {
    const runs = rawAiRuns.filter(r => r.type === 'buyer' && r.qIndex === qi);
    const okRuns = runs.filter(r => r.ok);
    const namedCount = okRuns.filter(r => r.brandNamed).length;
    const citedCount = okRuns.filter(r => r.siteCited).length;
    const allSources = okRuns.flatMap(r => r.sources);
    const allEntities = [...new Set(okRuns.flatMap(r => r.entities))];
    const searches = okRuns.flatMap(r => r.searchQueries);
    return {
      question: q,
      runsCompleted: okRuns.length,
      brandNamedInRuns: namedCount,
      siteCitedInRuns: citedCount,
      entities: allEntities,
      searchQueries: searches,
      sources: allSources,
      sampleAnswer: okRuns[0]?.text || '',
    };
  });

  const citationCounts = new Map();
  for (const qs of questionSummaries) {
    for (const s of qs.sources) {
      if (!s.url) continue;
      const prev = citationCounts.get(s.url) || { url: s.url, domain: s.domain, label: s.label, count: 0 };
      prev.count++;
      citationCounts.set(s.url, prev);
    }
  }
  const topCitedPages = [...citationCounts.values()].sort((a, b) => b.count - a.count).slice(0, 12);

  const brandChecks = rawAiRuns.filter(r => r.type === 'brand').map(r => ({
    run: r.run,
    ok: r.ok,
    brandNamed: r.brandNamed,
    siteCited: r.siteCited,
    text: r.text,
    sources: r.sources,
  }));

  const meteredBundle = {
    domain: cfg.domain,
    collectedAt: new Date().toISOString(),
    step3_keywords: {
      provider: 'Serpstat + Treg Routed SERP',
      keywords,
      serps,
    },
    step4_competitors: {
      topCompetitors,
      gaps: competitorGaps.sort((a, b) => (b.volume || 0) - (a.volume || 0)),
    },
    step5_ai_answers: {
      provider: 'cloro.ai-search.chatgpt.scrape (Live ChatGPT US + Web Search)',
      questions: questionSummaries,
      topCitedPages,
      brandChecks,
    },
  };

  fs.writeFileSync(path.join(outDir, 'metered-data.json'), JSON.stringify(meteredBundle, null, 2));
  console.log(`Saved ${path.join(outDir, 'metered-data.json')}`);
}

console.log('Starting balance:\n' + await tregBalance());
for (const cfg of SITE_CONFIGS) {
  if (process.env.AUDIT_SITE && cfg.key !== process.env.AUDIT_SITE) continue;
  await collectForSite(cfg);
}
console.log('\nEnding balance:\n' + await tregBalance());
