import {fileURLToPath} from 'node:url';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE = path.resolve(process.env.AUDIT_WORKSPACE || fileURLToPath(new URL('..', import.meta.url)));

const SITES = [
  {
    key: 'distropixel',
    domain: 'distropixel.com',
    origin: 'https://distropixel.com',
    gscProperty: 'sc-domain:distropixel.com',
    brandTerms: ['distropixel', 'distro pixel'],
  },
  {
    key: 'seolittleton',
    domain: 'seolittleton.com',
    origin: 'https://seolittleton.com',
    gscProperty: 'sc-domain:seolittleton.com',
    brandTerms: ['seolittleton', 'seo littleton'],
  },
];

// Date windows: current date is 2026-12-12, GSC lags ~2 days
const RECENT_START = '2026-09-12';
const RECENT_END = '2026-12-10';
const PRIOR_START = '2026-06-12';
const PRIOR_END = '2026-09-11';

function tregCall(toolPath, { method = 'GET', data = null } = {}) {
  const args = ['call', toolPath];
  if (method !== 'GET') {
    args.push('--method', method);
  }
  if (data !== null) {
    args.push('--data', JSON.stringify(data));
  }
  const out = execFileSync(process.env.TREG_CLI || 'treg', args, {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  return JSON.parse(out);
}

function gscQuery(siteUrl, body) {
  const enc = encodeURIComponent(siteUrl);
  return tregCall(`google-search-console/webmasters/v3/sites/${enc}/searchAnalytics/query`, {
    method: 'POST',
    data: body,
  });
}

function gscSitemaps(siteUrl) {
  const enc = encodeURIComponent(siteUrl);
  return tregCall(`google-search-console/webmasters/v3/sites/${enc}/sitemaps`);
}

function gscInspect(siteUrl, inspectionUrl) {
  try {
    return tregCall('google-search-console/v1/urlInspection/index:inspect', {
      method: 'POST',
      data: { inspectionUrl, siteUrl },
    });
  } catch (err) {
    return { error: String(err.message || err) };
  }
}

async function fetchText(url) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; TregAuditBot/1.0)' },
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, finalUrl: res.url, headers: Object.fromEntries(res.headers.entries()), text };
  } catch (err) {
    return { ok: false, status: 0, error: String(err.message || err), text: '' };
  }
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseHtmlAudit(url, html, headers, origin) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : null;

  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i)
    || html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  const metaDescription = descMatch ? descMatch[1].trim() : null;

  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => stripTags(m[1]));
  const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i)
    || html.match(/<link[^>]+href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : null;

  const metaRobotsMatches = [...html.matchAll(/<meta[^>]+name=["'](robots|googlebot|bingbot|oai-searchbot|claude-searchbot|perplexitybot)["'][^>]*content=["']([^"']*)["'][^>]*>/gi)]
    .map(m => ({ name: m[1].toLowerCase(), content: m[2] }));

  const xRobotsTag = headers['x-robots-tag'] || null;
  const allRobotsText = [
    ...metaRobotsMatches.map(m => m.content),
    xRobotsTag || '',
  ].join(' ').toLowerCase();

  const hasNoindex = /\bnoindex\b/.test(allRobotsText);
  const hasNosnippet = /\bnosnippet\b/.test(allRobotsText);
  const hasMaxSnippet = /\bmax-snippet\b/.test(allRobotsText);
  const hasDataNosnippet = /data-nosnippet/i.test(html);

  // Extract internal links
  const hrefs = [...html.matchAll(/<a[^>]+href=["']([^"'#]+)["']/gi)].map(m => m[1].trim());
  const internalLinks = new Set();
  for (const h of hrefs) {
    if (h.startsWith('mailto:') || h.startsWith('tel:') || h.startsWith('javascript:')) continue;
    try {
      const resolved = new URL(h, url);
      if (resolved.origin === origin) {
        resolved.hash = '';
        internalLinks.add(resolved.href);
      }
    } catch {}
  }

  // Author / About signals
  const hasAuthorSignal = /"author"\s*:/i.test(html)
    || /rel=["']author["']/i.test(html)
    || /by\s+[A-Z][a-z]+\s+[A-Z][a-z]+/.test(stripTags(html).slice(0, 6000));

  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyText = bodyMatch ? stripTags(bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')) : '';
  const wordCount = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;

  return {
    title,
    metaDescription,
    h1s: h1Matches,
    canonical,
    metaRobots: metaRobotsMatches,
    xRobotsTag,
    hasNoindex,
    hasNosnippet,
    hasMaxSnippet,
    hasDataNosnippet,
    hasAuthorSignal,
    wordCount,
    internalLinks: [...internalLinks],
    snippet: bodyText.slice(0, 500),
  };
}

function checkRobotsBots(robotsText) {
  const bots = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'GPTBot', 'ClaudeBot'];
  const lines = robotsText.split(/\r?\n/).map(l => l.replace(/#.*/, '').trim()).filter(Boolean);
  const groups = [];
  let current = null;
  for (const line of lines) {
    const [rawKey, ...rest] = line.split(':');
    if (!rest.length) continue;
    const key = rawKey.trim().toLowerCase();
    const val = rest.join(':').trim();
    if (key === 'user-agent') {
      if (!current || current.rules.length > 0) {
        current = { agents: [val.toLowerCase()], rules: [] };
        groups.push(current);
      } else {
        current.agents.push(val.toLowerCase());
      }
    } else if ((key === 'disallow' || key === 'allow') && current) {
      current.rules.push({ type: key, path: val });
    }
  }

  const disallows = groups.flatMap(g => g.rules.filter(r => r.type === 'disallow' && r.path).map(r => ({ agents: g.agents, path: r.path })));

  const status = {};
  for (const bot of bots) {
    const bLow = bot.toLowerCase();
    const exact = groups.filter(g => g.agents.includes(bLow));
    const wild = groups.filter(g => g.agents.includes('*'));
    const applicable = exact.length ? exact : wild;
    let blockedRoot = false;
    const blockedPaths = [];
    for (const g of applicable) {
      for (const r of g.rules) {
        if (r.type === 'disallow' && r.path === '/') blockedRoot = true;
        if (r.type === 'disallow' && r.path) blockedPaths.push(r.path);
      }
    }
    status[bot] = {
      allowed: !blockedRoot,
      matchedRule: exact.length ? bot : (wild.length ? '*' : 'none'),
      blockedPaths,
    };
  }
  return { status, disallows };
}

async function runForSite(site) {
  console.log(`\n=== Collecting free data for ${site.domain} ===`);
  const outDir = path.join(WORKSPACE, 'data', site.key);
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Search Console Baseline (Step 1)
  const totals = gscQuery(site.gscProperty, {
    startDate: RECENT_START,
    endDate: RECENT_END,
  });

  const daily = gscQuery(site.gscProperty, {
    startDate: RECENT_START,
    endDate: RECENT_END,
    dimensions: ['date'],
    rowLimit: 100,
  });

  const allQueries = gscQuery(site.gscProperty, {
    startDate: RECENT_START,
    endDate: RECENT_END,
    dimensions: ['query'],
    rowLimit: 500,
  });

  const topPages = gscQuery(site.gscProperty, {
    startDate: RECENT_START,
    endDate: RECENT_END,
    dimensions: ['page'],
    rowLimit: 100,
  });

  const queryPages = gscQuery(site.gscProperty, {
    startDate: RECENT_START,
    endDate: RECENT_END,
    dimensions: ['query', 'page'],
    rowLimit: 1000,
  });

  // Brand vs Non-Brand split
  const qRows = allQueries.rows || [];
  let brandClicks = 0, brandImps = 0, nonBrandClicks = 0, nonBrandImps = 0;
  let brandCount = 0, nonBrandCount = 0;
  for (const r of qRows) {
    const q = (r.keys[0] || '').toLowerCase();
    const isBrand = site.brandTerms.some(bt => q.includes(bt));
    if (isBrand) {
      brandClicks += r.clicks;
      brandImps += r.impressions;
      brandCount++;
    } else {
      nonBrandClicks += r.clicks;
      nonBrandImps += r.impressions;
      nonBrandCount++;
    }
  }
  const totalRow = (totals.rows && totals.rows[0]) || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  const withheldClicks = Math.max(0, totalRow.clicks - (brandClicks + nonBrandClicks));
  const withheldImps = Math.max(0, totalRow.impressions - (brandImps + nonBrandImps));

  // Striking distance (pos 5-20)
  const qpRows = queryPages.rows || [];
  const striking100 = qpRows
    .filter(r => r.position >= 5 && r.position <= 20 && r.impressions >= 100)
    .sort((a, b) => b.impressions - a.impressions);
  const strikingAll = qpRows
    .filter(r => r.position >= 5 && r.position <= 20 && r.impressions >= 10)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 50);

  // Step 8: Refresh / Decay (Recent 3m vs Prior 3m)
  const priorTotals = gscQuery(site.gscProperty, {
    startDate: PRIOR_START,
    endDate: PRIOR_END,
  });
  const priorPages = gscQuery(site.gscProperty, {
    startDate: PRIOR_START,
    endDate: PRIOR_END,
    dimensions: ['page'],
    rowLimit: 100,
  });
  const priorQueryPages = gscQuery(site.gscProperty, {
    startDate: PRIOR_START,
    endDate: PRIOR_END,
    dimensions: ['query', 'page'],
    rowLimit: 1000,
  });

  const recentPageMap = new Map((topPages.rows || []).map(r => [r.keys[0], r]));
  const priorPageMap = new Map((priorPages.rows || []).map(r => [r.keys[0], r]));
  const allPageUrls = new Set([...recentPageMap.keys(), ...priorPageMap.keys()]);
  const pageDelta = [];
  for (const url of allPageUrls) {
    const rec = recentPageMap.get(url) || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
    const pri = priorPageMap.get(url) || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
    pageDelta.push({
      page: url,
      recentClicks: rec.clicks,
      priorClicks: pri.clicks,
      clickDelta: rec.clicks - pri.clicks,
      recentImpressions: rec.impressions,
      priorImpressions: pri.impressions,
      impressionDelta: rec.impressions - pri.impressions,
      recentPosition: rec.position,
      priorPosition: pri.position,
    });
  }
  const decayingPages = [...pageDelta]
    .filter(p => p.clickDelta < 0 || p.impressionDelta < 0)
    .sort((a, b) => a.clickDelta - b.clickDelta || a.impressionDelta - b.impressionDelta)
    .slice(0, 15);

  // Step 2: Robots, Sitemap, GSC Sitemaps, Top 10 URL Inspection & HTML Audit
  const sitemapsGsc = gscSitemaps(site.gscProperty);
  const robotsRes = await fetchText(`${site.origin}/robots.txt`);
  const robotsAudit = checkRobotsBots(robotsRes.text || '');

  const sitemapRes = await fetchText(`${site.origin}/sitemap.xml`);
  const sitemapUrls = [...(sitemapRes.text || '').matchAll(/<loc>([^<]+)<\/loc>/gi)].map(m => m[1].trim());

  // Determine top 10 pages from baseline (fill from sitemap if < 10)
  const top10Urls = [];
  for (const r of (topPages.rows || [])) {
    if (top10Urls.length < 10 && !top10Urls.includes(r.keys[0])) top10Urls.push(r.keys[0]);
  }
  for (const u of sitemapUrls) {
    if (top10Urls.length < 10 && !top10Urls.includes(u)) top10Urls.push(u);
  }

  console.log(`Inspecting ${top10Urls.length} top pages in GSC & fetching live HTML...`);
  const pageAudits = [];
  for (const url of top10Urls) {
    const inspection = gscInspect(site.gscProperty, url);
    const fetched = await fetchText(url);
    const htmlAudit = fetched.ok ? parseHtmlAudit(url, fetched.text, fetched.headers, site.origin) : null;
    const idx = inspection?.inspectionResult?.indexStatusResult || {};
    pageAudits.push({
      url,
      httpStatus: fetched.status,
      finalUrl: fetched.finalUrl || url,
      gscVerdict: idx.verdict || inspection.error || 'UNKNOWN',
      gscCoverageState: idx.coverageState || null,
      gscRobotsTxtState: idx.robotsTxtState || null,
      gscIndexingState: idx.indexingState || null,
      gscLastCrawlTime: idx.lastCrawlTime || null,
      gscGoogleCanonical: idx.googleCanonical || null,
      gscUserCanonical: idx.userCanonical || null,
      gscCrawledAs: idx.crawledAs || null,
      html: htmlAudit,
    });
  }

  // Fetch all sitemap pages (up to 35) for click-depth BFS + internal link graph + About check
  const crawlUrls = [...new Set([site.origin + '/', ...sitemapUrls.slice(0, 35)])];
  const linkGraph = {};
  const pageStatuses = {};
  for (const u of crawlUrls) {
    const existing = pageAudits.find(p => p.url === u);
    if (existing && existing.html) {
      linkGraph[u] = existing.html.internalLinks;
      pageStatuses[u] = existing.httpStatus;
    } else {
      const f = await fetchText(u);
      pageStatuses[u] = f.status;
      if (f.ok) {
        const parsed = parseHtmlAudit(u, f.text, f.headers, site.origin);
        linkGraph[u] = parsed.internalLinks;
      } else {
        linkGraph[u] = [];
      }
    }
  }

  // BFS click depth from homepage
  const homeUrl = site.origin + '/';
  const depth = { [homeUrl]: 0 };
  const queue = [homeUrl];
  while (queue.length) {
    const curr = queue.shift();
    const d = depth[curr];
    for (const nxt of (linkGraph[curr] || [])) {
      if (depth[nxt] === undefined) {
        depth[nxt] = d + 1;
        queue.push(nxt);
      }
    }
  }

  // Inlink counts
  const inlinks = {};
  for (const u of sitemapUrls) inlinks[u] = 0;
  for (const [src, targets] of Object.entries(linkGraph)) {
    for (const t of targets) {
      if (t !== src && inlinks[t] !== undefined) inlinks[t]++;
    }
  }

  const aboutPages = sitemapUrls.filter(u => /about|team|author|who-we-are|company/i.test(u));

  const bundle = {
    site,
    collectedAt: new Date().toISOString(),
    windows: {
      recent: { start: RECENT_START, end: RECENT_END },
      prior: { start: PRIOR_START, end: PRIOR_END },
    },
    step1_baseline: {
      totals: totalRow,
      priorTotals: (priorTotals.rows && priorTotals.rows[0]) || { clicks: 0, impressions: 0, ctr: 0, position: 0 },
      daily: (daily.rows || []).map(r => ({
        date: r.keys[0],
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      })),
      brandSplit: {
        brand: { queries: brandCount, clicks: brandClicks, impressions: brandImps },
        nonBrand: { queries: nonBrandCount, clicks: nonBrandClicks, impressions: nonBrandImps },
        withheld: { clicks: withheldClicks, impressions: withheldImps },
      },
      topQueries: qRows.slice(0, 25).map(r => ({
        query: r.keys[0],
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
        isBrand: site.brandTerms.some(bt => (r.keys[0] || '').toLowerCase().includes(bt)),
      })),
      topPages: (topPages.rows || []).slice(0, 25).map(r => ({
        page: r.keys[0],
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      })),
      striking100: striking100.map(r => ({
        query: r.keys[0],
        page: r.keys[1],
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      })),
      strikingAll: strikingAll.map(r => ({
        query: r.keys[0],
        page: r.keys[1],
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      })),
    },
    step2_audit: {
      robotsTxt: robotsRes.text,
      robotsStatus: robotsRes.status,
      bots: robotsAudit.status,
      disallows: robotsAudit.disallows,
      sitemapCount: sitemapUrls.length,
      sitemapUrls,
      gscSitemaps: sitemapsGsc.sitemap || [],
      pageAudits,
      clickDepth: Object.fromEntries(top10Urls.map(u => [u, depth[u] ?? null])),
      brokenCrawledPages: Object.entries(pageStatuses).filter(([, s]) => s >= 400 || s === 0),
      aboutPages,
    },
    step8_refresh: {
      decayingPages,
      priorQueryPagesCount: (priorQueryPages.rows || []).length,
    },
    step9_links: {
      inlinks: Object.entries(inlinks).map(([url, count]) => ({ url, inlinks: count, depth: depth[url] ?? null }))
        .sort((a, b) => a.inlinks - b.inlinks),
    },
  };

  fs.writeFileSync(path.join(outDir, 'free-data.json'), JSON.stringify(bundle, null, 2));
  console.log(`Saved ${path.join(outDir, 'free-data.json')}`);
  console.log(`  Totals (3m): ${totalRow.clicks} clicks, ${totalRow.impressions} imps, CTR ${(totalRow.ctr * 100).toFixed(2)}%, pos ${totalRow.position.toFixed(1)}`);
  console.log(`  Striking (>=100 imps): ${striking100.length}, (>=10 imps): ${strikingAll.length}, Sitemap URLs: ${sitemapUrls.length}`);
}

for (const s of SITES) {
  if (process.env.AUDIT_SITE && s.key !== process.env.AUDIT_SITE) continue;
  await runForSite(s);
}
