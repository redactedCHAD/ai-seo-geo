import {fileURLToPath} from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';

const execFileAsync = promisify(execFile);
const WORKSPACE = path.resolve(process.env.AUDIT_WORKSPACE || fileURLToPath(new URL('..', import.meta.url)));

const CONFIGS = [
  {
    key: 'distropixel',
    domain: 'distropixel.com',
    origin: 'https://distropixel.com/',
    brandMatchers: ['distropixel', 'distro pixel'],
    marketPeers: ['distropixel.com', 'biddyco.com', 'darkroomagency.com', 'inbeat.agency', 'flighted.co'],
    ga4PropertyId: null,
    localPackQueries: [],
  },
  {
    key: 'seolittleton',
    domain: 'seolittleton.com',
    origin: 'https://seolittleton.com/',
    brandMatchers: ['seolittleton', 'seo littleton'],
    marketPeers: ['seolittleton.com', 'eyetoad.com', 'befoundseo.com', 'caseysseo.com', 'elevationmarketing.com'],
    ga4PropertyId: '546071079',
    localPackQueries: [
      { q: 'littleton seo', location: 'Littleton, Colorado, United States' },
      { q: 'local seo company littleton co', location: 'Littleton, Colorado, United States' },
      { q: 'seo highlands ranch co', location: 'Highlands Ranch, Colorado, United States' },
      { q: 'google business profile optimization littleton', location: 'Littleton, Colorado, United States' },
    ],
  },
];

async function tregCall(toolId, { method = 'POST', data = null } = {}) {
  const args = ['call', toolId, '--method', method];
  if (data !== null) args.push('--data', JSON.stringify(data));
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
  try { return new URL(url).hostname.toLowerCase(); } catch { return ''; }
}

function parseLighthouse(res, device) {
  const r = res?.tasks?.[0]?.result?.[0];
  if (!r) return { device, error: res?.tasks?.[0]?.status_message || 'No result' };
  const cats = r.categories || {};
  const aud = r.audits || {};
  const score = (c) => (cats[c]?.score != null ? Math.round(cats[c].score * 100) : null);
  const metric = (id) => ({
    displayValue: aud[id]?.displayValue || null,
    numericValue: aud[id]?.numericValue ?? null,
    score: aud[id]?.score ?? null,
  });
  const opportunities = Object.entries(aud)
    .filter(([, a]) => a && a.score !== null && a.score < 0.9 && (a.details?.type === 'opportunity' || a.details?.type === 'table') && a.title)
    .sort((a, b) => (a[1].score ?? 1) - (b[1].score ?? 1))
    .slice(0, 6)
    .map(([id, a]) => ({
      id,
      title: a.title,
      displayValue: a.displayValue || '',
      score: Math.round((a.score ?? 0) * 100),
    }));

  return {
    device,
    lighthouseVersion: r.lighthouseVersion,
    scores: {
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo'),
    },
    cwv: {
      lcp: metric('largest-contentful-paint'),
      cls: metric('cumulative-layout-shift'),
      fcp: metric('first-contentful-paint'),
      tbt: metric('total-blocking-time'),
      si: metric('speed-index'),
      ttfb: metric('server-response-time'),
    },
    opportunities,
  };
}

async function runForSite(cfg) {
  console.log(`\n========== ENRICHED COLLECTION: ${cfg.domain} ==========`);
  const outDir = path.join(WORKSPACE, 'data', cfg.key);
  const metered = JSON.parse(fs.readFileSync(path.join(outDir, 'metered-data.json'), 'utf8'));
  const buyerQuestions = metered.step5_ai_answers.questions.map(q => q.question);

  // 1. Moz URL Metrics (Your Site + 4 Market Competitors)
  let mozMetrics = [];
  try {
    const mozRes = await tregCall('moz.web.url.metrics', {
      data: { targets: cfg.marketPeers, distributions: false },
    });
    mozMetrics = (mozRes?.results || []).map(r => ({
      domain: r.root_domain || r.subdomain || r.page,
      isSelf: (r.root_domain || '').includes(cfg.domain),
      da: r.domain_authority ?? null,
      pa: r.page_authority ?? null,
      spamScore: r.spam_score ?? null,
      linkingRootDomains: r.root_domains_to_root_domain ?? null,
      externalLinks: r.external_pages_to_root_domain ?? null,
      nofollowLinks: r.external_nofollow_pages_to_root_domain ?? null,
      lastCrawled: r.last_crawled || null,
    }));
    console.log(`  Moz URL metrics: ${mozMetrics.length} domains (self DA=${mozMetrics.find(m => m.isSelf)?.da})`);
  } catch (e) {
    console.error('  Moz error:', e.message);
  }

  // 2. Serpstat Domain Overview (Your Site + 4 Market Competitors)
  let domainOverview = [];
  try {
    const domRes = await tregCall('serpstat.google.domain.overview', {
      data: {
        method: 'SerpstatDomainProcedure.getDomainsInfo',
        id: '1',
        params: { domains: cfg.marketPeers, se: 'g_us' },
      },
    });
    domainOverview = (domRes?.result?.data || []).map(r => ({
      domain: r.domain,
      isSelf: (r.domain || '').includes(cfg.domain),
      visibility: r.visible ?? null,
      estTraffic: r.traff ?? null,
      organicKeywords: r.keywords ?? null,
      paidKeywords: r.ad_keywords ?? null,
      ads: r.ads ?? null,
    }));
    console.log(`  Serpstat domain overview: ${domainOverview.length} domains`);
  } catch (e) {
    console.error('  Serpstat domain overview error:', e.message);
  }

  // 3. Serpstat Backlinks Summary (Your Site + Top 3 Competitors)
  const backlinkSummary = await mapLimit(cfg.marketPeers.slice(0, 4), 2, async (dom) => {
    try {
      const res = await tregCall('serpstat.web.backlinks.summary', {
        data: {
          method: 'SerpstatBacklinksProcedure.getSummaryV2',
          id: '1',
          params: { query: dom, searchType: 'domain' },
        },
      });
      const d = res?.result?.data || {};
      return {
        domain: dom,
        isSelf: dom.includes(cfg.domain),
        srank: d.srank ?? null,
        referringDomains: d.referring_domains ?? d.domains ?? null,
        totalBacklinks: d.links ?? d.external_links ?? null,
        followLinks: d.dofollow ?? d.follow ?? null,
        nofollowLinks: d.nofollow ?? null,
        subnets: d.referring_subnets ?? d.subnets ?? null,
      };
    } catch (e) {
      return { domain: dom, isSelf: dom.includes(cfg.domain), error: e.message };
    }
  });
  console.log(`  Serpstat backlinks summary: ${backlinkSummary.length} domains`);

  // 4. Lighthouse Core Web Vitals (Mobile + Desktop)
  const lighthouse = await mapLimit([true, false], 2, async (forMobile) => {
    try {
      const res = await tregCall('dataforseo.x.on-page-lighthouse-live-json', {
        data: [{
          url: cfg.origin,
          for_mobile: forMobile,
          categories: ['performance', 'accessibility', 'best-practices', 'seo'],
        }],
      });
      const parsed = parseLighthouse(res, forMobile ? 'mobile' : 'desktop');
      console.log(`  Lighthouse (${parsed.device}): Perf=${parsed.scores?.performance}, SEO=${parsed.scores?.seo}, LCP=${parsed.cwv?.lcp?.displayValue}`);
      return parsed;
    } catch (e) {
      console.error(`  Lighthouse (${forMobile ? 'mobile' : 'desktop'}) error:`, e.message);
      return { device: forMobile ? 'mobile' : 'desktop', error: e.message };
    }
  });

  // 5. Multi-Engine AI Visibility: Gemini (5 Qs) + Google AI Mode (5 Qs) + Perplexity (top 3 Qs)
  console.log('  Running Gemini (5), Google AI Mode (5), and Perplexity (3)...');
  const geminiRuns = await mapLimit(buyerQuestions, 3, async (prompt) => {
    try {
      const res = await tregCall('cloro.ai-search.gemini.scrape', {
        data: { prompt, country: 'US', include: { markdown: false } },
      });
      const r = res?.result || {};
      const text = r.text || '';
      const lower = text.toLowerCase();
      const sources = (r.sources || r.citationPills || []).map(s => ({
        url: s.url || '',
        domain: extractDomain(s.url || ''),
        label: s.label || s.title || '',
      }));
      return {
        engine: 'Google Gemini',
        prompt,
        ok: true,
        brandNamed: cfg.brandMatchers.some(m => lower.includes(m)) || lower.includes(cfg.domain),
        siteCited: sources.some(s => s.domain.includes(cfg.domain)),
        topDomains: [...new Set(sources.map(s => s.domain).filter(Boolean))].slice(0, 5),
        excerpt: text.slice(0, 900),
      };
    } catch (e) {
      return { engine: 'Google Gemini', prompt, ok: false, error: e.message, brandNamed: false, siteCited: false, topDomains: [] };
    }
  });

  const aiModeRuns = await mapLimit(buyerQuestions, 3, async (prompt) => {
    try {
      const res = await tregCall('cloro.google.serp.ai_mode', {
        data: { prompt, gl: 'US', hl: 'en', device: 'desktop' },
      });
      const r = res?.result || {};
      const text = r.text || '';
      const lower = text.toLowerCase();
      const sources = (r.sources || r.citationPills || []).map(s => ({
        url: s.url || '',
        domain: extractDomain(s.url || ''),
        label: s.label || s.title || '',
      }));
      return {
        engine: 'Google AI Mode',
        prompt,
        ok: true,
        brandNamed: cfg.brandMatchers.some(m => lower.includes(m)) || lower.includes(cfg.domain),
        siteCited: sources.some(s => s.domain.includes(cfg.domain)),
        topDomains: [...new Set(sources.map(s => s.domain).filter(Boolean))].slice(0, 5),
        excerpt: text.slice(0, 900),
      };
    } catch (e) {
      return { engine: 'Google AI Mode', prompt, ok: false, error: e.message, brandNamed: false, siteCited: false, topDomains: [] };
    }
  });

  const perplexityRuns = await mapLimit(buyerQuestions.slice(0, 3), 3, async (prompt) => {
    try {
      const res = await tregCall('dataforseo.x.ai-optimization-perplexity-llm-responses-live', {
        data: [{
          user_prompt: prompt,
          model_name: 'sonar',
          web_search_country_iso_code: 'US',
          max_output_tokens: 900,
        }],
      });
      const sections = res?.tasks?.[0]?.result?.[0]?.items?.[0]?.sections || [];
      const text = sections.map(s => s.text || '').join('\n');
      const lower = text.toLowerCase();
      const annotations = sections.flatMap(s => s.annotations || []);
      const sources = annotations.map(a => ({
        url: a.url || '',
        domain: extractDomain(a.url || ''),
        label: a.title || '',
      }));
      return {
        engine: 'Perplexity Sonar',
        prompt,
        ok: true,
        brandNamed: cfg.brandMatchers.some(m => lower.includes(m)) || lower.includes(cfg.domain),
        siteCited: sources.some(s => s.domain.includes(cfg.domain)),
        topDomains: [...new Set(sources.map(s => s.domain).filter(Boolean))].slice(0, 5),
        excerpt: text.slice(0, 900),
      };
    } catch (e) {
      return { engine: 'Perplexity Sonar', prompt, ok: false, error: e.message, brandNamed: false, siteCited: false, topDomains: [] };
    }
  });

  // 6. Local Pack / Google Maps GEO (for local site)
  const localPack = await mapLimit(cfg.localPackQueries, 2, async (lq) => {
    try {
      const res = await tregCall('serper.google.serp.places', {
        data: { q: lq.q, location: lq.location, gl: 'us', hl: 'en' },
      });
      const places = (res?.places || []).slice(0, 10).map((p, idx) => ({
        position: p.position || idx + 1,
        title: p.title || '',
        rating: p.rating ?? null,
        ratingCount: p.ratingCount ?? null,
        category: p.category || '',
        address: p.address || '',
        website: p.website || '',
        isSelf: (p.title || '').toLowerCase().includes('seo littleton') || (p.website || '').toLowerCase().includes(cfg.domain),
      }));
      const myRank = places.find(p => p.isSelf)?.position || null;
      console.log(`  Local Pack(${lq.q}): ${places.length} places, myRank=${myRank}`);
      return { query: lq.q, location: lq.location, myRank, places };
    } catch (e) {
      return { query: lq.q, location: lq.location, error: e.message, places: [] };
    }
  });

  // 7. GA4 Organic & Landing Page Metrics (FREE if connected)
  let ga4 = null;
  if (cfg.ga4PropertyId) {
    try {
      const sumRes = await tregCall(`google-analytics/v1beta/properties/${cfg.ga4PropertyId}:runReport`, {
        data: {
          dateRanges: [{ startDate: '90daysAgo', endDate: 'yesterday' }],
          dimensions: [{ name: 'sessionDefaultChannelGroup' }],
          metrics: [
            { name: 'sessions' },
            { name: 'activeUsers' },
            { name: 'engagementRate' },
            { name: 'screenPageViews' },
          ],
        },
      });
      const channels = (sumRes?.rows || []).map(r => ({
        channel: r.dimensionValues?.[0]?.value || 'Unknown',
        sessions: Number(r.metricValues?.[0]?.value || 0),
        users: Number(r.metricValues?.[1]?.value || 0),
        engagementRate: Number(r.metricValues?.[2]?.value || 0),
        pageViews: Number(r.metricValues?.[3]?.value || 0),
      }));
      ga4 = { propertyId: cfg.ga4PropertyId, window: '90daysAgo → yesterday', channels };
      console.log(`  GA4(${cfg.ga4PropertyId}): ${channels.length} channel rows`);
    } catch (e) {
      ga4 = { propertyId: cfg.ga4PropertyId, error: e.message };
    }
  }

  const enriched = {
    domain: cfg.domain,
    collectedAt: new Date().toISOString(),
    mozMetrics,
    domainOverview,
    backlinkSummary,
    lighthouse,
    multiEngineAi: {
      gemini: geminiRuns,
      googleAiMode: aiModeRuns,
      perplexity: perplexityRuns,
    },
    localPack,
    ga4,
    gbpStatus: {
      connected: true,
      status: 'paused_by_treg',
      note: 'Google Business Profile API is connected on your Treg account, currently paused pending Google API approval (auto-enables once approved).',
    },
  };

  fs.writeFileSync(path.join(outDir, 'enriched-data.json'), JSON.stringify(enriched, null, 2));
  console.log(`Saved ${path.join(outDir, 'enriched-data.json')}`);
}

console.log('Starting balance:\n' + await tregBalance());
for (const cfg of CONFIGS) {
  if (process.env.AUDIT_SITE && cfg.key !== process.env.AUDIT_SITE) continue;
  await runForSite(cfg);
}
console.log('\nEnding balance:\n' + await tregBalance());
