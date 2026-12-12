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
    brandMatchers: ['distropixel', 'distro pixel'],
    intersectTargets: { '1': 'biddyco.com', '2': 'darkroomagency.com', '3': 'inbeat.agency' },
    claudeCity: null,
    metaAdCompetitors: ['biddyco.com', 'darkroomagency.com', 'inbeat.agency', 'flighted.co'],
    outreachDomains: ['fifthdimension.agency', 'reverbico.com'],
    redditQueries: [
      'site:reddit.com best meta ads creative agency',
      'site:reddit.com performance creative agency paid social',
    ],
    youtubeQueries: [
      'meta ads creative strategy agency 2026',
      'paid social short form video ad production',
    ],
  },
  {
    key: 'seolittleton',
    domain: 'seolittleton.com',
    brandMatchers: ['seolittleton', 'seo littleton'],
    intersectTargets: { '1': 'eyetoad.com', '2': 'befoundseo.com', '3': 'caseysseo.com' },
    claudeCity: 'Littleton',
    metaAdCompetitors: [],
    outreachDomains: ['topseos.com', 'designrush.com'],
    redditQueries: [
      'site:reddit.com local seo agency denver OR littleton',
      'site:reddit.com google business profile optimization tips small business',
    ],
    youtubeQueries: [
      'local seo google business profile optimization 2026',
      'how to rank in chatgpt local business seo',
    ],
  },
];

// 3x3 Geo-Grid around Littleton / Highlands Ranch / Centennial, CO
const LITTLETON_GEO_GRID = [
  { label: 'NW · Columbine / Bow Mar', row: 0, col: 0, lat: 39.635, lng: -105.075 },
  { label: 'N · Englewood / Sheridan', row: 0, col: 1, lat: 39.645, lng: -105.005 },
  { label: 'NE · Greenwood Village', row: 0, col: 2, lat: 39.635, lng: -104.935 },
  { label: 'W · Ken Caryl North', row: 1, col: 0, lat: 39.595, lng: -105.085 },
  { label: 'Center · Downtown Littleton', row: 1, col: 1, lat: 39.613, lng: -105.016 },
  { label: 'E · Centennial West', row: 1, col: 2, lat: 39.595, lng: -104.940 },
  { label: 'SW · Roxborough / Ken Caryl', row: 2, col: 0, lat: 39.545, lng: -105.075 },
  { label: 'S · Highlands Ranch', row: 2, col: 1, lat: 39.553, lng: -104.970 },
  { label: 'SE · Lone Tree / Park Meadows', row: 2, col: 2, lat: 39.550, lng: -104.895 },
];

async function tregCall(toolId, { method = 'POST', data = null, query = {}, headers = {} } = {}) {
  const args = ['call', toolId];
  if (method && method !== 'GET') args.push('--method', method);
  for (const [k, v] of Object.entries(query)) {
    args.push('--query', `${k}=${v}`);
  }
  for (const [k, v] of Object.entries(headers)) {
    args.push('--header', `${k}: ${v}`);
  }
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

async function runForSite(cfg) {
  console.log(`\n========== V2 COLLECTION: ${cfg.domain} ==========`);
  const outDir = path.join(WORKSPACE, 'data', cfg.key);
  const metered = JSON.parse(fs.readFileSync(path.join(outDir, 'metered-data.json'), 'utf8'));
  const buyerQuestions = metered.step5_ai_answers.questions.map(q => q.question).slice(0, 3);

  // 1. Backlink Intersect (DataForSEO)
  let backlinkIntersect = [];
  try {
    const res = await tregCall('dataforseo.x.backlinks-domain-intersection-live', {
      method: 'POST',
      data: [{
        targets: cfg.intersectTargets,
        exclude_targets: [cfg.domain],
        include_subdomains: true,
        exclude_internal_backlinks: true,
        intersection_mode: 'partial',
        limit: 25,
        order_by: ['1.rank,desc'],
      }],
    });
    const items = res?.tasks?.[0]?.result?.[0]?.items || [];
    backlinkIntersect = items.map(it => {
      const di = it.domain_intersection || {};
      const matched = Object.entries(di).filter(([, v]) => v && v.backlinks > 0).map(([k, v]) => ({
        competitor: cfg.intersectTargets[k],
        backlinks: v.backlinks,
        rank: v.rank,
        referringDomain: v.target,
      }));
      const first = Object.values(di).find(Boolean) || {};
      return {
        referringDomain: first.target || '',
        rank: first.rank ?? null,
        competitorsLinked: matched.map(m => m.competitor),
        competitorCount: matched.length,
        totalCompBacklinks: matched.reduce((s, m) => s + (m.backlinks || 0), 0),
      };
    }).filter(x => x.referringDomain).sort((a, b) => b.competitorCount - a.competitorCount || (b.rank || 0) - (a.rank || 0));
    console.log(`  Backlink Intersect: ${backlinkIntersect.length} gap domains`);
  } catch (e) {
    console.error('  Backlink Intersect error:', e.message);
  }

  // 2. SE Ranking Referring Domains + Anchors (for self)
  let refDomains = [];
  try {
    const res = await tregCall('seranking.web.linking_domains.list', {
      method: 'GET',
      query: { target: cfg.domain, mode: 'domain', limit: 20 },
    });
    refDomains = (res?.refdomains || []).map(r => ({
      domain: r.refdomain,
      backlinks: r.backlinks,
      dofollow: r.dofollow_backlinks,
      inlinkRank: r.domain_inlink_rank,
      firstSeen: r.first_seen,
    }));
    console.log(`  SE Ranking refDomains: ${refDomains.length}`);
  } catch (e) {
    console.error('  SE Ranking refDomains error:', e.message);
  }

  let anchors = [];
  try {
    const res = await tregCall('seranking.web.anchors.list', {
      method: 'GET',
      query: { target: cfg.domain, mode: 'domain', limit: 15 },
    });
    anchors = (res?.anchors || []).map(a => ({
      anchor: a.anchor || '(empty / image)',
      backlinks: a.backlinks,
      refdomains: a.refdomains,
      dofollow: a.dofollow_backlinks,
      nofollow: a.nofollow_backlinks,
    }));
    console.log(`  SE Ranking anchors: ${anchors.length}`);
  } catch (e) {
    console.error('  SE Ranking anchors error:', e.message);
  }

  // 3. Claude Live Web-Search (5th AI Engine!)
  console.log(`  Running 3 live Claude Sonnet web-search checks...`);
  const claudeRuns = await mapLimit(buyerQuestions, 3, async (prompt) => {
    try {
      const payload = {
        user_prompt: prompt,
        model_name: 'claude-sonnet-5-5',
        web_search: true,
        force_web_search: true,
        web_search_country_iso_code: 'US',
        max_output_tokens: 450,
      };
      if (cfg.claudeCity) payload.web_search_city = cfg.claudeCity;
      const res = await tregCall('dataforseo.x.ai-optimization-claude-llm-responses-live', {
        method: 'POST',
        data: [payload],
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
      const named = cfg.brandMatchers.some(m => lower.includes(m)) || lower.includes(cfg.domain);
      const cited = sources.some(s => s.domain.includes(cfg.domain));
      console.log(`    Claude (${prompt.slice(0, 42)}...): named=${named}, cited=${cited}, cost=$${res?.cost}`);
      return {
        engine: 'Claude Sonnet (Live Web)',
        prompt,
        ok: true,
        brandNamed: named,
        siteCited: cited,
        cost: res?.cost ?? null,
        topDomains: [...new Set(sources.map(s => s.domain).filter(Boolean))].slice(0, 5),
        excerpt: text.slice(0, 950),
      };
    } catch (e) {
      console.error('    Claude error:', e.message);
      return { engine: 'Claude Sonnet (Live Web)', prompt, ok: false, error: e.message, brandNamed: false, siteCited: false, topDomains: [] };
    }
  });

  // 4. Competitor Meta Ad Library Spy (for DistroPixel)
  const metaAds = [];
  if (cfg.metaAdCompetitors.length) {
    for (const comp of cfg.metaAdCompetitors) {
      try {
        const res = await tregCall('crawl4ai.meta-ads.library.advertiser', {
          method: 'POST',
          data: { page: comp, active_status: 'active', country: 'US', limit: 6 },
        });
        const rows = (res?.rows || []).slice(0, 6).map(r => ({
          pageName: r.page_name || comp,
          body: (r.body || '').slice(0, 260),
          cta: r.cta || '',
          format: r.display_format || '',
          adUrl: r.ad_url || '',
          linkUrl: r.link_url || '',
          isActive: r.is_active ?? true,
        }));
        metaAds.push({ competitor: comp, activeCount: rows.length, ads: rows, warning: res?.data?.meta?.warnings?.[0] || null });
        console.log(`  Meta Ad Spy (${comp}): ${rows.length} active ads`);
      } catch (e) {
        metaAds.push({ competitor: comp, activeCount: 0, ads: [], error: e.message });
      }
    }
  }

  // 5. Local Falcon 3x3 Geo-Grid + Competitor Google Reviews (for SEOlittleton)
  let geoGrid = [];
  let competitorReviews = [];
  if (cfg.key === 'seolittleton') {
    console.log('  Running 3x3 Local Falcon Geo-Grid (9 points)...');
    geoGrid = await mapLimit(LITTLETON_GEO_GRID, 3, async (pt) => {
      try {
        const res = await tregCall('localfalcon.google.maps.rank', {
          method: 'GET',
          query: { lat: pt.lat, lng: pt.lng, keyword: 'littleton seo', zoom: 13 },
        });
        const items = res?.data?.results || [];
        const selfHit = items.find(r => (r.title || '').toLowerCase().includes('seo littleton') || (r.display_link || '').toLowerCase().includes('seolittleton'));
        return {
          ...pt,
          myRank: selfHit ? selfHit.rank : null,
          top3: items.slice(0, 3).map(r => ({
            rank: r.rank,
            title: r.title,
            rating: r.rating,
            reviews: r.reviews_cnt,
          })),
        };
      } catch (e) {
        return { ...pt, myRank: null, error: e.message, top3: [] };
      }
    });
    console.log('  Local Falcon Geo-Grid done:', geoGrid.map(g => `${g.label.split(' ')[0]}:${g.myRank || '20+'}`).join(', '));

    // Fetch live Google reviews for top 3 Littleton Map Pack competitors via Serper Places -> Reviews
    try {
      const pl = await tregCall('serper.google.serp.places', {
        method: 'POST',
        data: { q: 'littleton seo', location: 'Littleton, Colorado, United States', gl: 'us', hl: 'en' },
      });
      const topPlaces = (pl?.places || []).filter(p => p.cid && (p.ratingCount || 0) > 0).slice(0, 3);
      for (const p of topPlaces) {
        try {
          const revRes = await tregCall('serper.google.serp.reviews', {
            method: 'POST',
            data: { cid: String(p.cid), gl: 'us', hl: 'en', sortBy: 'mostRelevant' },
          });
          const revs = (revRes?.reviews || []).slice(0, 5).map(r => ({
            rating: r.rating,
            date: r.date || '',
            author: r.user?.name || 'Reviewer',
            snippet: (r.snippet || '').slice(0, 240),
          }));
          competitorReviews.push({
            business: p.title,
            rating: p.rating,
            ratingCount: p.ratingCount,
            category: p.category,
            reviews: revs,
          });
          console.log(`  Reviews (${p.title}): ${revs.length} pulled (${p.rating}* / ${p.ratingCount})`);
        } catch (e) {
          console.error(`  Reviews error (${p.title}):`, e.message);
        }
      }
    } catch (e) {
      console.error('  Places for reviews error:', e.message);
    }
  }

  // 6. Step 12 Verified Outreach Contacts (Tomba domain search)
  const outreachContacts = [];
  for (const dom of cfg.outreachDomains) {
    try {
      const res = await tregCall('tomba.companies.emails.list', {
        method: 'GET',
        query: { domain: dom, limit: 10 },
      });
      const org = res?.data?.organization || {};
      const emails = (res?.data?.emails || []).slice(0, 5).map(em => ({
        email: em.email,
        name: [em.first_name, em.last_name].filter(Boolean).join(' ') || 'Editorial / Team',
        position: em.position || em.department || '',
        confidence: em.score ?? null,
      }));
      outreachContacts.push({
        domain: dom,
        company: org.organization || dom,
        pattern: org.pattern || '',
        totalFound: res?.meta?.total ?? emails.length,
        emails,
      });
      console.log(`  Tomba contacts (${dom}): ${emails.length} emails (total=${res?.meta?.total})`);
      await new Promise(r => setTimeout(r, 1200));
    } catch (e) {
      outreachContacts.push({ domain: dom, emails: [], error: e.message });
    }
  }

  // 7. Reddit & YouTube AI-Citation Thread Monitor (Step 12 Community Play)
  const redditThreads = [];
  for (const rq of cfg.redditQueries) {
    try {
      const res = await tregCall('treg.google.serp.organic', {
        method: 'POST',
        headers: { 'X-Treg-Route-Max-Cost': '0.01' },
        data: { q: rq, country: 'us', language: 'en', limit: 6 },
      });
      const items = (res?.output?.results || []).filter(r => (r.url || r.link || '').includes('reddit.com')).slice(0, 4);
      for (const it of items) {
        const u = it.url || it.link || '';
        const subMatch = u.match(/reddit\.com\/r\/([^/]+)/i);
        redditThreads.push({
          query: rq.replace('site:reddit.com ', ''),
          subreddit: subMatch ? `r/${subMatch[1]}` : 'reddit',
          title: it.title || u,
          url: u,
          snippet: (it.snippet || it.description || '').slice(0, 220),
        });
      }
      console.log(`  Reddit SERP (${rq}): ${items.length} threads`);
    } catch (e) {
      console.error('  Reddit SERP error:', e.message);
    }
  }

  const youtubeVideos = [];
  for (const yq of cfg.youtubeQueries) {
    try {
      const res = await tregCall('youtube.youtube.search.videos', {
        method: 'GET',
        query: { part: 'snippet', q: yq, type: 'video', maxResults: 4, order: 'relevance' },
      });
      const items = res?.items || [];
      for (const it of items) {
        const vid = it?.id?.videoId;
        const sn = it?.snippet || {};
        if (!vid) continue;
        youtubeVideos.push({
          query: yq,
          videoId: vid,
          url: `https://www.youtube.com/watch?v=${vid}`,
          title: sn.title || '',
          channel: sn.channelTitle || '',
          publishedAt: (sn.publishedAt || '').slice(0, 10),
          description: (sn.description || '').slice(0, 180),
        });
      }
      console.log(`  YouTube Search (${yq}): ${items.length} videos (FREE)`);
    } catch (e) {
      console.error('  YouTube Search error:', e.message);
    }
  }

  const v2 = {
    domain: cfg.domain,
    collectedAt: new Date().toISOString(),
    backlinks: {
      intersect: backlinkIntersect,
      refDomains,
      anchors,
    },
    claudeRuns,
    metaAds,
    geoGrid,
    competitorReviews,
    outreachContacts,
    communityMonitor: {
      redditThreads,
      youtubeVideos,
    },
  };

  fs.writeFileSync(path.join(outDir, 'v2-data.json'), JSON.stringify(v2, null, 2));
  console.log(`Saved ${path.join(outDir, 'v2-data.json')}`);
}

console.log('Starting balance:\n' + await tregBalance());
for (const cfg of CONFIGS) {
  if (process.env.AUDIT_SITE && cfg.key !== process.env.AUDIT_SITE) continue;
  await runForSite(cfg);
}
console.log('\nEnding balance:\n' + await tregBalance());
