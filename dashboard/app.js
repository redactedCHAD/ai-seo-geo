(() => {
  const DATA = window.SEO_DASHBOARD_DATA;
  if (!DATA) {
    document.getElementById('appRoot').innerHTML = '<p>Missing dashboard/data.js</p>';
    return;
  }

  const state = {
    mode: ['seolittleton','distropixel'].includes(new URLSearchParams(location.search).get('site')) ? new URLSearchParams(location.search).get('site') : (document.body.dataset.defaultSite || 'seolittleton'), // 'distropixel' | 'seolittleton'
    tab: Array.from(document.querySelectorAll('[data-tab]')).some(t=>t.dataset.tab===new URLSearchParams(location.search).get('tab')) ? new URLSearchParams(location.search).get('tab') : 'overview',
    kwSearch: '',
    kwSort: 'volume',
    serpIdx: 0,
    qSearch: '',
    qFilter: 'all',
    chartMetric: 'impressions',
    pinnedTipEl: null,
  };

  // Metric Dictionary for Hover + Click Tooltips
  const METRIC_TIPS = {
    gsc_clicks: {
      title: 'Google Search Clicks (90 Days)',
      desc: 'Total organic clicks from Google Search results to your domain over the last 90 days, compared against the prior 90-day window.',
      source: 'Google Search Console OAuth · webmasters/v3/searchAnalytics/query (Free via Treg)',
    },
    gsc_impressions: {
      title: 'Google Search Impressions (90 Days)',
      desc: 'Number of times any page on your domain appeared in Google Search results (including AI Overviews where reported).',
      source: 'Google Search Console OAuth · webmasters/v3/searchAnalytics/query (Free via Treg)',
    },
    gsc_position: {
      title: 'Average Ranking Position',
      desc: 'Mean organic rank across all queries where your site earned impressions. Lower numbers are better (1 = top of page 1).',
      source: 'Google Search Console OAuth · webmasters/v3/searchAnalytics/query (Free via Treg)',
    },
    moz_da: {
      title: 'Moz Domain Authority (DA) & Linking Root Domains',
      desc: 'Logarithmic 1–100 score predicting how well your root domain can rank vs market competitors, driven by unique linking root domains and link quality.',
      source: 'Moz Links API · moz.web.url.metrics ($0.00667/domain via Treg)',
    },
    moz_pa: {
      title: 'Moz Page Authority (PA)',
      desc: 'Logarithmic 1–100 score predicting the ranking strength of your homepage/target URL specifically.',
      source: 'Moz Links API · moz.web.url.metrics ($0.00667/domain via Treg)',
    },
    moz_spam: {
      title: 'Moz Spam Score',
      desc: 'Percentage of sites with similar link-profile features that Google penalized. "-1" means too few spam signals to score (clean).',
      source: 'Moz Links API · moz.web.url.metrics ($0.00667/domain via Treg)',
    },
    aeo_sov: {
      title: '5-Engine AI Share of Voice (AEO / GEO)',
      desc: 'Percentage of live unbranded buyer prompts where AI engines explicitly recommend or name your brand across ChatGPT US, Google Gemini, Google AI Mode, Perplexity Sonar, and Claude Sonnet 5.5.',
      source: 'Cloro (chatgpt, gemini, ai_mode) + DataForSEO (perplexity sonar, claude-sonnet-5-5) via Treg',
    },
    backlink_intersect: {
      title: 'Competitor Backlink Intersect (Link Gap)',
      desc: 'Referring domains that currently link to one or more of your direct market competitors but do NOT yet link to your domain — your highest-probability link-building targets.',
      source: 'DataForSEO Backlinks · dataforseo.x.backlinks-domain-intersection-live ($0.0242/call)',
    },
    anchor_audit: {
      title: 'Referring Domains & Anchor Text Profile',
      desc: 'Live inventory of your current referring domains, inlink rank, and anchor-text ratios (branded vs URL vs exact-match) to spot over-optimization or thin authority.',
      source: 'SE Ranking · seranking.web.linking_domains.list & web.anchors.list ($0.000179/row)',
    },
    geo_grid: {
      title: 'Local Falcon 3×3 Neighborhood Geo-Grid',
      desc: 'Simulated Google Maps rank for "littleton seo" at 9 distinct GPS coordinates across Downtown Littleton, Highlands Ranch, Ken Caryl, Centennial, and Englewood.',
      source: 'Local Falcon · localfalcon.google.maps.rank ($0.0064/coordinate via Treg)',
    },
    meta_ads: {
      title: 'Competitor Meta Ad Library Spy',
      desc: 'Live active Facebook & Instagram ads currently running for your direct paid-social agency competitors — exposing hooks, formats, CTAs, and landing pages.',
      source: 'Crawl4AI Meta Ad Library · crawl4ai.meta-ads.library.advertiser ($0.00165/advertiser)',
    },
    comp_reviews: {
      title: 'Competitor Google Reviews Miner',
      desc: 'Live customer reviews from Littleton Map Pack leaders to mine buyer language, service differentiators, and positioning gaps.',
      source: 'Serper Reviews API · serper.google.serp.reviews ($0.001/business via Treg)',
    },
    outreach_emails: {
      title: 'Verified Step 12 Outreach Contacts',
      desc: 'Verified editorial and team email addresses found on the exact publications & directories cited by AI engines in Step 5.',
      source: 'Tomba · tomba.companies.emails.list ($0.0089/domain via Treg)',
    },
    community_monitor: {
      title: 'Reddit & YouTube AI-Citation Thread Monitor',
      desc: 'Live Reddit threads and YouTube videos ranking for your buyer prompts — prime Step 12 community surfaces where honest founder replies earn both buyers and AI citations.',
      source: 'Crawl4AI Google SERP (Reddit) + Serper Google Videos (YouTube) via Treg',
    },
    cwv_perf: {
      title: 'Mobile Lighthouse Performance & LCP',
      desc: 'Google Lighthouse v13.4 Mobile Performance score (0–100) and Largest Contentful Paint (LCP). Google defines <= 2.5 s LCP and <= 0.10 CLS as "Good".',
      source: 'DataForSEO Lighthouse · dataforseo.x.on-page-lighthouse-live-json ($0.0035/audit via Treg)',
    },
    indexed_top10: {
      title: 'Top 10 Pages Indexation (Googlebot)',
      desc: 'Live Google Search Console URL Inspection verdict on your 10 highest-priority pages. Confirms whether Googlebot indexed the page or flagged canonical/crawl issues.',
      source: 'Google Search Console OAuth · v1/urlInspection/index:inspect (Free via Treg)',
    },
    serpstat_vol: {
      title: 'US Monthly Search Volume & Keyword Difficulty (KD)',
      desc: 'Measured US monthly Google searches and 0–100 ranking difficulty from Serpstat (zero AI-estimated numbers). Lower KD + higher CPC = best commercial wedge.',
      source: 'Serpstat · serpstat.google.keywords.ideas & volume ($0.0005/kw via Treg)',
    },
    serpstat_domain: {
      title: 'Market Peer Traffic & Visibility Benchmark',
      desc: 'Third-party estimated monthly US organic traffic, visibility index, and referring domains comparing your site directly against your real market competitors.',
      source: 'Serpstat · serpstat.google.domain.overview & serpstat.web.backlinks.summary ($0.0025/domain)',
    },
    local_pack: {
      title: 'Google Maps Local Pack (GEO)',
      desc: 'Live top-10 Google Maps business listings for local buyer queries, showing your Map Pack rank vs local competitors’ star ratings and review counts.',
      source: 'Serper Places API · serper.google.serp.places ($0.001/query via Treg)',
    },
    ga4_channels: {
      title: 'GA4 90-Day Channel Attribution (incl. AI Assistants)',
      desc: 'Actual sessions, users, and engagement rate by acquisition channel from your connected Google Analytics 4 property — including verified AI Assistant visits.',
      source: 'Google Analytics 4 OAuth · google-analytics/v1beta/properties/546071079:runReport (Free via Treg)',
    },
  };

  document.getElementById('spentVal').textContent = `$${DATA.tregCostSummary.totalSpentUsd.toFixed(4)}`;
  document.getElementById('leftVal').textContent = `$${DATA.tregCostSummary.endingBalanceUsd.toFixed(4)}`;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtInt = (n) => Number(n || 0).toLocaleString('en-US');
  const fmtPct = (n) => `${(Number(n || 0) * 100).toFixed(2)}%`;
  const fmtPos = (n) => (n ? Number(n).toFixed(1) : '—');
  const shortPath = (url, domain) => {
    try { const u = new URL(url); return u.pathname + u.search; } catch { return String(url || '').replace(`https://${domain}`, '') || '/'; }
  };

  function tipLabel(labelText, tipKey) {
    return `<button type="button" class="tip-trigger" data-tip="${esc(tipKey)}" aria-expanded="false"><span>${esc(labelText)}</span><span class="tip-icon" aria-hidden="true">i</span></button>`;
  }

  function renderDelta(curr, prev, invert = false) {
    if (!prev && !curr) return '<span class="delta-flat">No change</span>';
    const diff = curr - prev;
    if (Math.abs(diff) < 0.0001) return '<span class="delta-flat">Flat vs prior 3m</span>';
    const good = invert ? diff < 0 : diff > 0;
    const sign = diff > 0 ? '+' : '';
    const pct = prev ? ` (${sign}${((diff / prev) * 100).toFixed(0)}%)` : '';
    return `<span class="${good ? 'delta-up' : 'delta-down'}">${sign}${Number.isInteger(diff) ? fmtInt(diff) : diff.toFixed(1)}${pct} vs prior 3m</span>`;
  }

  // Interactive Popover Positioning (Hover + Click)
  const pop = document.getElementById('metricPopover');
  const popTitle = document.getElementById('popTitle');
  const popDesc = document.getElementById('popDesc');
  const popSrc = document.getElementById('popSrc');

  function showTip(el, pin = false) {
    const key = el.dataset.tip;
    const info = METRIC_TIPS[key];
    if (!info) return;
    if (pin && state.pinnedTipEl === el) {
      hideTip(true);
      return;
    }
    if (state.pinnedTipEl && !pin && state.pinnedTipEl !== el) return;
    if (pin) {
      if (state.pinnedTipEl) state.pinnedTipEl.setAttribute('aria-expanded', 'false');
      state.pinnedTipEl = el;
      el.setAttribute('aria-expanded', 'true');
    }
    popTitle.textContent = info.title;
    popDesc.textContent = info.desc;
    popSrc.textContent = `Treg Source: ${info.source}`;

    const r = el.getBoundingClientRect();
    const popW = Math.min(330, window.innerWidth - 24);
    const left = Math.min(window.innerWidth - popW - 12, Math.max(12, r.left));
    const top = r.bottom + 8 + 140 > window.innerHeight ? Math.max(12, r.top - 140) : r.bottom + 8;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.classList.add('visible');
    pop.setAttribute('aria-hidden', 'false');
  }

  function hideTip(force = false) {
    if (!force && state.pinnedTipEl) return;
    if (state.pinnedTipEl) {
      state.pinnedTipEl.setAttribute('aria-expanded', 'false');
      state.pinnedTipEl = null;
    }
    pop.classList.remove('visible');
    pop.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', (e) => {
    const trig = e.target.closest('.tip-trigger');
    if (trig) {
      e.stopPropagation();
      showTip(trig, true);
      return;
    }
    if (!e.target.closest('#metricPopover')) hideTip(true);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideTip(true);
  });

  function wireMetricTips() {
    document.querySelectorAll('.tip-trigger').forEach(el => {
      el.addEventListener('mouseenter', () => showTip(el, false));
      el.addEventListener('mouseleave', () => hideTip(false));
    });
  }

  // Interactive SVG Daily Line Chart
  function renderTrendSvg(daily, color, metric = 'impressions', idPrefix = 'c1') {
    if (!daily || !daily.length) return '<p class="panel-subtitle">No daily Search Console rows returned.</p>';
    const W = 680, H = 210, padL = 44, padR = 14, padT = 16, padB = 28;
    const vals = daily.map(d => Number(d[metric] || 0));
    const maxV = Math.max(1, ...vals);
    const x = (i) => padL + (i / Math.max(1, daily.length - 1)) * (W - padL - padR);
    const y = (v) => padT + (1 - v / maxV) * (H - padT - padB);

    const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const areaPts = `${padL},${H - padB} ${pts} ${x(vals.length - 1).toFixed(1)},${H - padB}`;

    const ticks = [0, 0.5, 1].map(t => {
      const v = Math.round(maxV * t);
      const yy = y(v);
      return `<line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="#DDD6C8" stroke-dasharray="3,3" />
              <text x="${padL - 8}" y="${yy + 4}" text-anchor="end" font-size="10" fill="#756F65" font-family="JetBrains Mono">${fmtInt(v)}</text>`;
    }).join('');

    const firstDate = daily[0]?.date || '';
    const midDate = daily[Math.floor(daily.length / 2)]?.date || '';
    const lastDate = daily[daily.length - 1]?.date || '';

    const hitRects = daily.map((d, i) => {
      const cx = x(i);
      const cy = y(vals[i]);
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="${color}" opacity="0" class="chart-dot"
        data-date="${esc(d.date)}" data-clicks="${d.clicks}" data-imps="${d.impressions}" data-pos="${d.position.toFixed(1)}" />`;
    }).join('');

    return `
      <div class="chart-box" data-chart-box="${idPrefix}">
        <div class="chart-tooltip" id="tt-${idPrefix}"></div>
        <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="90-day Search Console trend">
          ${ticks}
          <polygon points="${areaPts}" fill="${color}" fill-opacity="0.11" />
          <polyline fill="none" stroke="${color}" stroke-width="2.2" points="${pts}" />
          <text x="${padL}" y="${H - 6}" font-size="10" fill="#756F65" font-family="JetBrains Mono">${firstDate}</text>
          <text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#756F65" font-family="JetBrains Mono">${midDate}</text>
          <text x="${W - padR}" y="${H - 6}" text-anchor="end" font-size="10" fill="#756F65" font-family="JetBrains Mono">${lastDate}</text>
          ${hitRects}
        </svg>
      </div>
    `;
  }

  function wireChartTooltips() {
    document.querySelectorAll('.chart-box').forEach(box => {
      const id = box.getAttribute('data-chart-box');
      const tt = document.getElementById(`tt-${id}`);
      box.querySelectorAll('.chart-dot').forEach(dot => {
        dot.addEventListener('mouseenter', (e) => {
          dot.setAttribute('opacity', '1');
          const rect = box.getBoundingClientRect();
          const cx = e.clientX - rect.left;
          const cy = e.clientY - rect.top;
          tt.innerHTML = `<strong>${dot.dataset.date}</strong> · ${dot.dataset.clicks} clicks · ${fmtInt(dot.dataset.imps)} imps · pos ${dot.dataset.pos}`;
          tt.style.left = `${Math.min(rect.width - 210, Math.max(8, cx - 80))}px`;
          tt.style.top = `${Math.max(4, cy - 38)}px`;
          tt.style.opacity = '1';
        });
        dot.addEventListener('mouseleave', () => {
          dot.setAttribute('opacity', '0');
          tt.style.opacity = '0';
        });
      });
    });
  }

  // --- 00 OVERVIEW ---
  function renderOverview(site) {
    const k = site.kpis;
    const peers = (site.step4.marketBenchmarks || []).filter(p => !p.isSelf);
    const avgPeerDa = peers.length ? Math.round(peers.reduce((s, p) => s + (p.mozDa || 0), 0) / peers.length) : null;
    const allPct = k.allEnginesTotal ? Math.round((k.allEnginesNamed / k.allEnginesTotal) * 100) : 0;
    const ga4 = site.enriched?.ga4;

    return `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;">
          <div>
            <p class="eyebrow">${esc(site.meta.domain)} · Standalone AEO / SEO / GEO Command Center</p>
            <h2 class="hero-headline">${esc(site.meta.brand)} — ${esc(site.meta.tagline)}</h2>
            <p class="hero-sub">${esc(site.meta.what)} Click or hover any <strong>(i)</strong> metric badge to inspect its plain-English definition and exact Treg data source.</p>
          </div>
          <span class="source-tag">23 Treg Endpoints Active · Updated Dec 12, 2026</span>
        </div>

        <div class="kpi-ledger">
          <div class="kpi-cell">
            <div class="kpi-label">${tipLabel('GSC Clicks (90d)', 'gsc_clicks')}</div>
            <div class="kpi-value">${fmtInt(k.clicks)}</div>
            <div class="kpi-delta">${renderDelta(k.clicks, k.priorClicks)}</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">${tipLabel('Impressions', 'gsc_impressions')}</div>
            <div class="kpi-value">${fmtInt(k.impressions)}</div>
            <div class="kpi-delta">${renderDelta(k.impressions, k.priorImpressions)}</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">${tipLabel('Moz DA / RDs', 'moz_da')}</div>
            <div class="kpi-value">${k.mozDa ?? '—'} <span style="font-size:0.9rem;color:var(--muted);">/ ${fmtInt(k.mozLinkingRootDomains)} RD</span></div>
            <div class="kpi-delta">Peer avg DA: <strong>${avgPeerDa ?? '—'}</strong> · PA ${k.mozPa ?? '—'}</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">${tipLabel('5-Engine AEO SOV', 'aeo_sov')}</div>
            <div class="kpi-value" style="color:${site.meta.accent};">${allPct}%</div>
            <div class="kpi-delta">${k.allEnginesNamed}/${k.allEnginesTotal} runs across 5 AI engines</div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">${tipLabel('Mobile CWV', 'cwv_perf')}</div>
            <div class="kpi-value">${k.mobilePerf ?? '—'}<span style="font-size:0.95rem;color:var(--muted);">/100</span></div>
            <div class="kpi-delta">LCP: <strong>${esc(k.mobileLcp || '—')}</strong></div>
          </div>
          <div class="kpi-cell">
            <div class="kpi-label">${tipLabel('Top 10 Indexed', 'indexed_top10')}</div>
            <div class="kpi-value">${k.indexedTop10}/${k.inspectedCount}</div>
            <div class="kpi-delta">${k.sitemapCount} URLs in sitemap.xml</div>
          </div>
        </div>

        <div class="broadsheet-split">
          <div class="stack-md">
            <div class="panel">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;flex-wrap:wrap;">
                <div>
                  <h3 class="panel-title">90-Day Search Console Trajectory</h3>
                  <p class="panel-subtitle" style="margin:0;">${site.windows.recent.start} → ${site.windows.recent.end} · Source: <span class="mono">google-search-console</span> (Free)</p>
                </div>
                <div class="filter-pills" data-ui-segmented="Table or chart view">
                  <button class="pill-btn ${state.chartMetric === 'impressions' ? 'active' : ''}" data-chart-metric="impressions">Impressions</button>
                  <button class="pill-btn ${state.chartMetric === 'clicks' ? 'active' : ''}" data-chart-metric="clicks">Clicks</button>
                </div>
              </div>
              ${renderTrendSvg(site.step1.daily, site.meta.accent, state.chartMetric, 'single-ov')}
            </div>

            ${ga4 && ga4.channels && ga4.channels.length ? `
              <div class="panel">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                  <h3 class="panel-title" style="margin:0;">${tipLabel('GA4 90-Day Acquisition & AI Assistant Traffic', 'ga4_channels')}</h3>
                  <span class="source-tag">GA4 Property ${esc(ga4.propertyId)} · Free</span>
                </div>
                <p class="panel-subtitle">Verified sessions and engagement rate by channel (including direct AI Assistant referrals).</p>
                <div class="table-wrap">
                  <table>
                    <thead><tr><th>Channel</th><th class="num">Sessions</th><th class="num">Users</th><th class="num">Engagement</th><th class="num">Views</th></tr></thead>
                    <tbody>
                      ${ga4.channels.map(c => `
                        <tr class="${c.channel.toLowerCase().includes('ai') ? 'self-row' : ''}">
                          <td><strong>${esc(c.channel)}</strong> ${c.channel.toLowerCase().includes('ai') ? '<span class="badge badge-pass">AEO Verified</span>' : ''}</td>
                          <td class="num">${fmtInt(c.sessions)}</td>
                          <td class="num">${fmtInt(c.users)}</td>
                          <td class="num">${(c.engagementRate * 100).toFixed(1)}%</td>
                          <td class="num">${fmtInt(c.pageViews)}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : `
              <div class="panel">
                <h3 class="panel-title">GA4 Property Connection</h3>
                <p class="panel-subtitle" style="margin:0;">No GA4 property matched <strong>${esc(site.meta.domain)}</strong> in your connected Google Analytics account (properties found: PixelPix, promptpro-c774e, verdant-6b9b7, vibe-dev-26, admin/dashboard.js, littletonseo.com). Add a GA4 stream for ${esc(site.meta.domain)} to track AI Assistant referral sessions here automatically.</p>
              </div>
            `}
          </div>

          <div class="panel">
            <h3 class="panel-title">Priority Action Queue (All Data Sources)</h3>
            <p class="panel-subtitle">Synthesized from GSC, Moz, DataForSEO Lighthouse, Serper Local Pack & 4-Engine AEO.</p>
            <div class="fix-list">
              ${site.step2.rankedFixes.slice(0, 6).map(f => `
                <div class="fix-row">
                  <span class="fix-priority fix-${f.priority}">${f.priority}</span>
                  <div>
                    <p class="fix-title">${esc(f.title)}</p>
                    <p class="fix-evidence">${esc(f.evidence)}</p>
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-top:6px;">
                      <span class="source-tag">${esc(f.source || f.category)}</span>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- STEP 1: BASELINE ---
  function renderStep1(site) {
    const b = site.step1;
    const bs = b.brandSplit;
    const totImp = Math.max(1, bs.brand.impressions + bs.nonBrand.impressions + bs.withheld.impressions);
    const brandPct = (bs.brand.impressions / totImp) * 100;
    const nonBrandPct = (bs.nonBrand.impressions / totImp) * 100;
    const withheldPct = (bs.withheld.impressions / totImp) * 100;

    const filteredQs = b.topQueries.filter(q => {
      if (state.qFilter === 'brand' && !q.isBrand) return false;
      if (state.qFilter === 'nonbrand' && q.isBrand) return false;
      if (state.qSearch && !q.query.toLowerCase().includes(state.qSearch.toLowerCase())) return false;
      return true;
    });

    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Step 1 · Baseline · Google Search Console (Free)</p>
            <h2 class="section-title">${esc(site.meta.domain)} — Queries, Brand Split & Striking Distance</h2>
          </div>
          <span class="source-tag">google-search-console · ${site.windows.recent.start} → ${site.windows.recent.end}</span>
        </div>

        <div class="broadsheet-split">
          <div class="panel">
            <h3 class="panel-title">Brand vs Non-Brand vs Withheld Split</h3>
            <p class="panel-subtitle">Google withholds rare queries, so brand + non-brand never sums to the site total.</p>
            <div class="split-bar">
              <div style="width:${brandPct.toFixed(1)}%;background:${site.meta.accent};"></div>
              <div style="width:${nonBrandPct.toFixed(1)}%;background:#161513;"></div>
              <div style="width:${withheldPct.toFixed(1)}%;background:#BEB6A6;"></div>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Segment</th><th class="num">Queries</th><th class="num">Clicks</th><th class="num">Impressions</th><th class="num">Imp Share</th></tr></thead>
                <tbody>
                  <tr><td><span class="badge badge-pass">Brand</span></td><td class="num">${bs.brand.queries}</td><td class="num">${fmtInt(bs.brand.clicks)}</td><td class="num">${fmtInt(bs.brand.impressions)}</td><td class="num">${brandPct.toFixed(1)}%</td></tr>
                  <tr><td><span class="badge badge-neutral">Non-Brand</span></td><td class="num">${bs.nonBrand.queries}</td><td class="num">${fmtInt(bs.nonBrand.clicks)}</td><td class="num">${fmtInt(bs.nonBrand.impressions)}</td><td class="num">${nonBrandPct.toFixed(1)}%</td></tr>
                  <tr><td><span class="badge badge-warn">Withheld</span></td><td class="num">—</td><td class="num">${fmtInt(bs.withheld.clicks)}</td><td class="num">${fmtInt(bs.withheld.impressions)}</td><td class="num">${withheldPct.toFixed(1)}%</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="panel">
            <h3 class="panel-title">Striking Distance Queue (Pos 5–20)</h3>
            <p class="panel-subtitle">Pages already near page one — highest-leverage optimization queue.</p>
            ${b.strikingAll.length === 0 ? `
              <p class="panel-subtitle" style="padding:14px;background:var(--paper);border:1px solid var(--rule);">
                <strong>0 queries currently at positions 5–20 with &ge;10 impressions.</strong> Fix canonical/internal links (Step 2) and publish targeted service pages (Step 6) first.
              </p>
            ` : `
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Query</th><th>Ranking Page</th><th class="num">Imps</th><th class="num">Pos</th></tr></thead>
                  <tbody>
                    ${b.strikingAll.slice(0, 12).map(s => `
                      <tr>
                        <td><strong>${esc(s.query)}</strong> ${s.impressions >= 100 ? '<span class="badge badge-warn">&ge;100</span>' : ''}</td>
                        <td class="mono">${esc(shortPath(s.page, site.meta.domain))}</td>
                        <td class="num">${fmtInt(s.impressions)}</td>
                        <td class="num"><strong>${fmtPos(s.position)}</strong></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>

        <div class="panel">
          <div class="table-controls">
            <h3 class="panel-title" style="margin:0;">Top Queries (Search Console)</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <input class="search-input" id="qSearchInput" placeholder="Filter queries..." value="${esc(state.qSearch)}" />
              <div class="filter-pills">
                <button class="pill-btn ${state.qFilter === 'all' ? 'active' : ''}" data-qfilter="all">All</button>
                <button class="pill-btn ${state.qFilter === 'brand' ? 'active' : ''}" data-qfilter="brand">Brand</button>
                <button class="pill-btn ${state.qFilter === 'nonbrand' ? 'active' : ''}" data-qfilter="nonbrand">Non-Brand</button>
              </div>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Query</th><th>Type</th><th class="num">Clicks</th><th class="num">Impressions</th><th class="num">CTR</th><th class="num">${tipLabel('Avg Pos', 'gsc_position')}</th></tr></thead>
              <tbody>
                ${filteredQs.map(q => `
                  <tr>
                    <td><strong>${esc(q.query)}</strong></td>
                    <td><span class="badge ${q.isBrand ? 'badge-pass' : 'badge-neutral'}">${q.isBrand ? 'Brand' : 'Non-Brand'}</span></td>
                    <td class="num">${fmtInt(q.clicks)}</td>
                    <td class="num">${fmtInt(q.impressions)}</td>
                    <td class="num">${fmtPct(q.ctr)}</td>
                    <td class="num">${fmtPos(q.position)}</td>
                  </tr>
                `).join('') || '<tr><td colspan="6">No matching queries.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // --- STEP 2: BOTS, TECH & CORE WEB VITALS ---
  function renderStep2(site) {
    const a = site.step2;
    const lhList = site.enriched?.lighthouse || [];
    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Step 2 · Crawlability, AI Bots, Indexation & Core Web Vitals</p>
            <h2 class="section-title">${esc(site.meta.domain)} — Technical Health & Lighthouse v13.4</h2>
          </div>
          <span class="source-tag">GSC URL Inspection (Free) + DataForSEO Lighthouse ($0.0035/audit)</span>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <h3 class="panel-title" style="margin:0;">${tipLabel('Google Lighthouse & Core Web Vitals (Mobile & Desktop)', 'cwv_perf')}</h3>
            <span class="source-tag">dataforseo.x.on-page-lighthouse-live-json</span>
          </div>
          <div class="cwv-grid">
            ${lhList.map(l => `
              <div style="border:1px solid var(--rule);background:var(--paper);padding:16px 18px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                  <strong style="text-transform:uppercase;font-size:0.8rem;letter-spacing:0.08em;">${esc(l.device)} Audit (Lighthouse ${esc(l.lighthouseVersion || '13.4')})</strong>
                  <span class="badge ${(l.scores?.performance || 0) >= 90 ? 'badge-pass' : 'badge-warn'}">Perf ${l.scores?.performance ?? '—'}/100</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;">
                  <div><div class="kpi-label">Perf</div><strong style="font-family:var(--font-serif);font-size:1.3rem;">${l.scores?.performance ?? '—'}</strong></div>
                  <div><div class="kpi-label">A11y</div><strong style="font-family:var(--font-serif);font-size:1.3rem;">${l.scores?.accessibility ?? '—'}</strong></div>
                  <div><div class="kpi-label">Best Pr.</div><strong style="font-family:var(--font-serif);font-size:1.3rem;">${l.scores?.bestPractices ?? '—'}</strong></div>
                  <div><div class="kpi-label">SEO</div><strong style="font-family:var(--font-serif);font-size:1.3rem;">${l.scores?.seo ?? '—'}</strong></div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;border-top:1px solid var(--rule);padding-top:10px;font-size:0.78rem;">
                  <div>LCP: <strong class="mono">${esc(l.cwv?.lcp?.displayValue || '—')}</strong></div>
                  <div>CLS: <strong class="mono">${esc(l.cwv?.cls?.displayValue || '—')}</strong></div>
                  <div>FCP: <strong class="mono">${esc(l.cwv?.fcp?.displayValue || '—')}</strong></div>
                  <div>TBT: <strong class="mono">${esc(l.cwv?.tbt?.displayValue || '—')}</strong></div>
                  <div>SI: <strong class="mono">${esc(l.cwv?.si?.displayValue || '—')}</strong></div>
                  <div>TTFB: <strong class="mono">${esc(l.cwv?.ttfb?.displayValue || '—')}</strong></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="panel">
          <h3 class="panel-title">robots.txt Bot Access Matrix</h3>
          <p class="panel-subtitle">Search bots decide AI citation eligibility; GPTBot & ClaudeBot are training bots.</p>
          <div class="bot-grid">
            ${Object.entries(a.bots).map(([bot, st]) => {
              const isSearch = /SearchBot|Googlebot|Bingbot|Perplexity/.test(bot);
              return `
                <div class="bot-item">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="bot-name">${esc(bot)}</span>
                    <span class="badge ${st.allowed ? 'badge-pass' : 'badge-fail'}">${st.allowed ? 'Allowed' : 'Blocked'}</span>
                  </div>
                  <span style="font-size:0.74rem;color:var(--muted);">${isSearch ? 'Search / Citation Bot' : 'Training Bot'} · Rule: <span class="mono">${esc(st.matchedRule)}</span></span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel">
          <h3 class="panel-title">Top 10 Pages — Live GSC Inspection & HTML Checks</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Page Path</th><th>GSC Verdict & Coverage</th><th class="num">Depth</th><th>Title / H1</th><th>Directives & Author</th></tr>
              </thead>
              <tbody>
                ${a.pageAudits.map(p => {
                  const vClass = p.gscVerdict === 'PASS' ? 'badge-pass' : 'badge-warn';
                  return `
                    <tr>
                      <td class="mono"><a class="ext-link" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.path)}</a><br/><span style="color:var(--muted);font-size:0.7rem;">HTTP ${p.httpStatus} · ${fmtInt(p.wordCount)} words</span></td>
                      <td><span class="badge ${vClass}">${esc(p.gscVerdict)}</span><br/><span style="font-size:0.76rem;color:var(--ink-2);">${esc(p.gscCoverageState || '—')}</span></td>
                      <td class="num mono">${p.clickDepth === null ? '<span class="badge badge-fail">Unlinked</span>' : `${p.clickDepth} click${p.clickDepth === 1 ? '' : 's'}`}</td>
                      <td><div style="font-weight:600;font-size:0.82rem;">${esc(p.title || 'MISSING')}</div><div style="font-size:0.76rem;color:var(--muted);">H1: ${esc(p.h1 || 'MISSING')}</div></td>
                      <td>
                        <span class="badge ${p.hasNoindex ? 'badge-fail' : 'badge-pass'}">${p.hasNoindex ? 'NOINDEX' : 'Indexable'}</span>
                        <span class="badge ${p.hasNosnippet ? 'badge-fail' : 'badge-neutral'}">${p.hasNosnippet ? 'NOSNIPPET' : 'Snippet OK'}</span>
                        <span class="badge ${p.hasAuthorSignal ? 'badge-pass' : 'badge-warn'}">${p.hasAuthorSignal ? 'Author OK' : 'No Author'}</span>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <h3 class="panel-title">Ranked Fix Queue (Evidence-Backed)</h3>
          <div class="fix-list">
            ${a.rankedFixes.map(f => `
              <div class="fix-row">
                <span class="fix-priority fix-${f.priority}">${f.priority}</span>
                <div>
                  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                    <p class="fix-title" style="margin:0;">${esc(f.title)}</p>
                    <span class="source-tag">${esc(f.source || f.category)}</span>
                  </div>
                  <p class="fix-evidence"><strong>Evidence:</strong> ${esc(f.evidence)}</p>
                  <p class="fix-action"><strong>Action:</strong> ${esc(f.action)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // --- STEP 3: KEYWORDS & LIVE SERPS ---
  function renderStep3(site) {
    const kws = [...site.step3.keywords]
      .filter(k => !state.kwSearch || k.keyword.toLowerCase().includes(state.kwSearch.toLowerCase()))
      .sort((a, b) => {
        if (state.kwSort === 'kd') return (a.difficulty ?? 999) - (b.difficulty ?? 999);
        if (state.kwSort === 'cpc') return (b.cpc ?? 0) - (a.cpc ?? 0);
        return (b.volume ?? 0) - (a.volume ?? 0);
      });

    const serps = site.step3.serps || [];
    const activeSerp = serps[state.serpIdx] || serps[0];

    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Step 3 · Real Keyword Research & Live Google US SERPs</p>
            <h2 class="section-title">${esc(site.meta.domain)} — Verified Volumes, Difficulty & SERP Inspector</h2>
          </div>
          <span class="source-tag">serpstat.google.keywords.* + treg.google.serp.organic</span>
        </div>

        <div class="panel">
          <div class="table-controls">
            <h3 class="panel-title" style="margin:0;">${tipLabel(`Keyword Intelligence (${kws.length} keywords)`, 'serpstat_vol')}</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
              <input class="search-input" id="kwSearchInput" placeholder="Search keywords..." value="${esc(state.kwSearch)}" />
              <div class="filter-pills">
                <button class="pill-btn ${state.kwSort === 'volume' ? 'active' : ''}" data-kwsort="volume">Sort: Volume</button>
                <button class="pill-btn ${state.kwSort === 'kd' ? 'active' : ''}" data-kwsort="kd">Sort: Easiest KD</button>
                <button class="pill-btn ${state.kwSort === 'cpc' ? 'active' : ''}" data-kwsort="cpc">Sort: CPC</button>
              </div>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Keyword</th><th class="num">US Vol/mo</th><th class="num">KD</th><th class="num">CPC</th><th>Intent</th><th>My GSC Rank</th></tr></thead>
              <tbody>
                ${kws.map(k => {
                  const kd = k.difficulty;
                  const kdBadge = kd == null ? 'badge-neutral' : (kd <= 15 ? 'badge-pass' : kd <= 35 ? 'badge-warn' : 'badge-fail');
                  return `
                    <tr>
                      <td><strong>${esc(k.keyword)}</strong></td>
                      <td class="num"><strong>${k.volume != null ? fmtInt(k.volume) : '—'}</strong></td>
                      <td class="num"><span class="badge ${kdBadge}">${kd != null ? Number(kd).toFixed(0) : '—'}</span></td>
                      <td class="num mono">${k.cpc != null ? `$${Number(k.cpc).toFixed(2)}` : '—'}</td>
                      <td>${(k.intents || []).map(i => `<span class="badge badge-neutral">${esc(i)}</span>`).join(' ') || '—'}</td>
                      <td class="mono">${k.myRank ? `#${fmtPos(k.myRank.position)} (${k.myRank.impressions} imps)` : '<span style="color:var(--muted);">Not ranking</span>'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <h3 class="panel-title">Live Google US SERP Inspector</h3>
          <p class="panel-subtitle">Click any keyword to inspect live top-10 Google US organic results via Treg.</p>
          <div class="filter-pills" style="margin-bottom:16px;">
            ${serps.map((s, idx) => `<button class="pill-btn ${idx === state.serpIdx ? 'active' : ''}" data-serp-idx="${idx}">${esc(s.keyword)}</button>`).join('')}
          </div>
          ${activeSerp ? `
            <div style="margin-bottom:10px;font-size:0.8rem;color:var(--muted);">
              Provider: <span class="mono">${esc(activeSerp.servedBy)}</span> · Your domain in top 10: <strong>${activeSerp.myPosition ? `#${activeSerp.myPosition}` : 'Not in top 10'}</strong>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th class="num">#</th><th>Domain</th><th>Title & Live URL</th></tr></thead>
                <tbody>
                  ${(activeSerp.results || []).map(r => `
                    <tr>
                      <td class="num mono">${r.position}</td>
                      <td class="mono"><strong>${esc(r.domain)}</strong></td>
                      <td>
                        <a class="ext-link" href="${esc(r.url)}" target="_blank" rel="noopener"><strong>${esc(r.title || r.url)}</strong></a>
                        <div style="font-size:0.76rem;color:var(--muted);">${esc((r.snippet || '').slice(0, 150))}</div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  // --- STEP 4: AUTHORITY, BACKLINK INTERSECT, MARKET PEERS & GAPS ---
  function renderStep4(site) {
    const s4 = site.step4;
    const peers = s4.marketBenchmarks || [];
    const bl = site.enriched?.v2?.backlinks || { intersect: [], refDomains: [], anchors: [] };
    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Step 4 · Moz Authority, Backlink Intersect, Anchors & Content Gaps</p>
            <h2 class="section-title">${esc(site.meta.domain)} vs Direct Market Competition</h2>
          </div>
          <span class="source-tag">Moz + Serpstat + DataForSEO Intersect + SE Ranking Backlinks</span>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <h3 class="panel-title" style="margin:0;">${tipLabel('Moz Authority & Serpstat Market Peer Benchmarks', 'serpstat_domain')}</h3>
            <span class="source-tag">moz.web.url.metrics + serpstat.google.domain.overview</span>
          </div>
          <p class="panel-subtitle">Direct comparison of your domain authority, link profile, spam health, and organic footprint against your real SERP competitors.</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Domain</th>
                  <th class="num">${tipLabel('Moz DA', 'moz_da')}</th>
                  <th class="num">${tipLabel('Moz PA', 'moz_pa')}</th>
                  <th class="num">${tipLabel('Spam', 'moz_spam')}</th>
                  <th class="num">Moz Linking RDs</th>
                  <th class="num">Serpstat Traffic</th>
                  <th class="num">Serpstat KWs</th>
                  <th class="num">Serpstat Ref Dom.</th>
                </tr>
              </thead>
              <tbody>
                ${peers.map(p => {
                  const spamTxt = p.mozSpamScore === -1 ? '<span class="badge badge-pass">Clean (-1)</span>'
                    : p.mozSpamScore <= 10 ? `<span class="badge badge-pass">${p.mozSpamScore}%</span>`
                    : `<span class="badge badge-fail">${p.mozSpamScore}%</span>`;
                  return `
                    <tr class="${p.isSelf ? 'self-row' : ''}">
                      <td class="mono">${esc(p.domain)} ${p.isSelf ? '<span class="badge badge-pass">YOU</span>' : ''}</td>
                      <td class="num"><strong>${p.mozDa ?? '—'}</strong></td>
                      <td class="num">${p.mozPa ?? '—'}</td>
                      <td class="num">${spamTxt}</td>
                      <td class="num">${p.mozLinkingRootDomains != null ? fmtInt(p.mozLinkingRootDomains) : '—'}</td>
                      <td class="num">${p.serpstatTraffic != null ? fmtInt(p.serpstatTraffic) : '—'}</td>
                      <td class="num">${p.serpstatKeywords != null ? fmtInt(p.serpstatKeywords) : '—'}</td>
                      <td class="num">${p.serpstatRefDomains != null ? fmtInt(p.serpstatRefDomains) : '—'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="broadsheet-split">
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <h3 class="panel-title" style="margin:0;">${tipLabel(`Competitor Backlink Intersect (${bl.intersect.length} Gap Domains)`, 'backlink_intersect')}</h3>
              <span class="source-tag">dataforseo.x.backlinks-domain-intersection-live</span>
            </div>
            <p class="panel-subtitle">Referring domains linking to your direct market competitors that do NOT yet link to ${esc(site.meta.domain)}.</p>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Referring Domain</th><th class="num">Rank</th><th class="num">Rivals Linked</th><th>Competitors</th></tr></thead>
                <tbody>
                  ${bl.intersect.slice(0, 15).map(b => `
                    <tr>
                      <td class="mono"><strong>${esc(b.referringDomain)}</strong></td>
                      <td class="num">${b.rank ?? '—'}</td>
                      <td class="num"><span class="badge ${b.competitorCount >= 2 ? 'badge-pass' : 'badge-neutral'}">${b.competitorCount}x</span></td>
                      <td class="mono" style="font-size:0.74rem;">${esc(b.competitorsLinked.join(', '))}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="4">No intersect rows.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <h3 class="panel-title" style="margin:0;">${tipLabel('Your Anchor Text & Referring Domains', 'anchor_audit')}</h3>
              <span class="source-tag">seranking.web.anchors.list</span>
            </div>
            <p class="panel-subtitle">Current anchor-text distribution (${bl.anchors.length} anchors · ${bl.refDomains.length} referring domains indexed).</p>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Anchor Text</th><th class="num">Links</th><th class="num">RDs</th><th class="num">Follow</th></tr></thead>
                <tbody>
                  ${bl.anchors.map(a => `
                    <tr>
                      <td><strong>${esc(a.anchor)}</strong></td>
                      <td class="num">${fmtInt(a.backlinks)}</td>
                      <td class="num">${fmtInt(a.refdomains)}</td>
                      <td class="num">${fmtInt(a.dofollow)}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="4">No anchor data indexed yet.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="panel">
          <h3 class="panel-title">Topic-Relevant Competitor Content Gaps (Positions 1–20)</h3>
          <p class="panel-subtitle">Source: <span class="mono">dataforseo.google.domain.ranked_keywords</span>. Top 10 honest-to-write picks badged for Step 6.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Pick</th><th>Keyword</th><th class="num">Volume</th><th class="num">KD</th><th>Competitor & Pos</th><th>Ranking Page</th></tr></thead>
              <tbody>
                ${s4.gaps.map((g, idx) => `
                  <tr>
                    <td>${idx < 10 ? '<span class="badge badge-pass">Top 10</span>' : '<span class="badge badge-neutral">Gap</span>'}</td>
                    <td><strong>${esc(g.keyword)}</strong></td>
                    <td class="num">${g.volume != null ? fmtInt(g.volume) : '—'}</td>
                    <td class="num">${g.difficulty != null ? g.difficulty : '—'}</td>
                    <td class="mono">${esc(g.competitor)} <strong>#${g.competitorPosition}</strong></td>
                    <td class="mono" style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                      <a class="ext-link" href="${esc(g.competitorPage)}" target="_blank" rel="noopener">${esc(g.competitorPage)}</a>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6">No filtered gaps found.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // --- STEP 5: 5-ENGINE AEO, GEO-GRID, REVIEWS & META AD SPY ---
  function renderStep5(site) {
    const ai = site.step5;
    const et = ai.engineTotals;
    const lp = site.enriched?.localPack || [];
    const v2 = site.enriched?.v2 || {};
    const geoGrid = v2.geoGrid || [];
    const compReviews = v2.competitorReviews || [];
    const metaAds = v2.metaAds || [];

    const engineCards = [
      { name: 'ChatGPT US', data: et.chatgpt, ep: 'cloro.ai-search.chatgpt.scrape' },
      { name: 'Google Gemini', data: et.gemini, ep: 'cloro.ai-search.gemini.scrape' },
      { name: 'Google AI Mode', data: et.googleAiMode, ep: 'cloro.google.serp.ai_mode' },
      { name: 'Perplexity Sonar', data: et.perplexity, ep: 'dataforseo...perplexity' },
      { name: 'Claude 5.5 Web', data: et.claude || { named: 0, cited: 0, total: 0 }, ep: 'dataforseo...claude' },
    ];

    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Step 5 · 5-Engine AEO Visibility, Geo-Grid, Reviews & Ad Spy</p>
            <h2 class="section-title">${esc(site.meta.domain)} — ChatGPT, Gemini, AI Mode, Perplexity & Claude</h2>
          </div>
          <span class="source-tag">${esc(ai.provider)}</span>
        </div>

        <div class="engine-grid">
          ${engineCards.map(ec => {
            const pct = ec.data.total ? Math.round((ec.data.named / ec.data.total) * 100) : 0;
            return `
              <div class="engine-tile">
                <div class="kpi-label">${tipLabel(ec.name, 'aeo_sov')}</div>
                <div class="kpi-value" style="font-size:1.65rem;color:${pct > 0 ? site.meta.accent : 'var(--ink)'};">${pct}%</div>
                <div class="kpi-delta">Named <strong>${ec.data.named}/${ec.data.total}</strong> · Cited <strong>${ec.data.cited}/${ec.data.total}</strong></div>
                <div class="mono" style="font-size:0.65rem;color:var(--muted);margin-top:6px;">${esc(ec.ep)}</div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="panel">
          <h3 class="panel-title">5-Engine Buyer Question Matrix (Click any row for live excerpts)</h3>
          <p class="panel-subtitle">Exact brand-mention & citation performance per buyer prompt across all 5 live AI engines (including Claude Sonnet 5.5).</p>
          ${ai.fourEngineMatrix.map((row, idx) => {
            const badge = (obj, label) => {
              if (!obj || !obj.total) return `<span class="badge badge-neutral">${label}: —</span>`;
              const cls = obj.named > 0 ? 'badge-pass' : obj.cited > 0 ? 'badge-warn' : 'badge-fail';
              return `<span class="badge ${cls}">${label} ${obj.named}/${obj.total}${obj.cited ? ` (${obj.cited}c)` : ''}</span>`;
            };
            return `
              <div class="ai-q-card ${idx === 0 ? 'open' : ''}">
                <button class="ai-q-head" data-toggle-ai style="grid-template-columns:1fr auto;">
                  <span class="ai-q-text">${esc(row.question)}</span>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
                    ${badge(row.chatgpt, 'GPT')}
                    ${badge(row.gemini, 'Gem')}
                    ${badge(row.googleAiMode, 'AIMode')}
                    ${badge(row.perplexity, 'Pplx')}
                    ${badge(row.claude, 'Claude')}
                  </div>
                </button>
                <div class="ai-q-body">
                  <div style="margin-top:10px;font-size:0.78rem;color:var(--muted);">
                    ChatGPT top domains: ${row.chatgpt.topDomains.map(d => `<span class="mono" style="margin-right:8px;">${esc(d)}</span>`).join('') || 'None'}
                  </div>
                  <div class="excerpt-box"><strong>[ChatGPT US Live Excerpt]</strong>\n${esc(row.chatgpt.sampleAnswer || 'No answer captured.')}</div>
                  ${row.claude?.excerpt ? `<div class="excerpt-box"><strong>[Claude Sonnet 5.5 Live Web Excerpt]</strong>\n${esc(row.claude.excerpt)}</div>` : ''}
                  ${row.perplexity?.excerpt ? `<div class="excerpt-box"><strong>[Perplexity Sonar Live Excerpt]</strong>\n${esc(row.perplexity.excerpt)}</div>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${geoGrid.length ? `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <h3 class="panel-title" style="margin:0;">${tipLabel('Local Falcon 3×3 Geo-Grid Heatmap ("littleton seo")', 'geo_grid')}</h3>
              <span class="source-tag">localfalcon.google.maps.rank ($0.0064/pt)</span>
            </div>
            <p class="panel-subtitle">Simulated Google Maps rank across 9 South Denver / Littleton / Highlands Ranch GPS coordinates, showing the current #1 leader at each point.</p>
            <div class="geo-grid-3x3">
              ${geoGrid.map(pt => `
                <div class="geo-cell">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <strong style="font-size:0.8rem;">${esc(pt.label)}</strong>
                    <span class="badge ${pt.myRank && pt.myRank <= 3 ? 'badge-pass' : pt.myRank ? 'badge-warn' : 'badge-fail'}">${pt.myRank ? `#${pt.myRank}` : '20+'}</span>
                  </div>
                  <div class="mono" style="font-size:0.68rem;color:var(--muted);">${pt.lat}, ${pt.lng}</div>
                  <div style="font-size:0.76rem;color:var(--ink-2);">
                    ${(pt.top3 || []).map(t => `<div><span class="mono">#${t.rank}</span> ${t.title ? esc(t.title) : `Map Pack #${t.rank}`} · <strong>${t.rating ? `${t.rating}★` : '—'}</strong>${t.reviews ? ` (${t.reviews} rev)` : ''}</div>`).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${lp.length ? `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <h3 class="panel-title" style="margin:0;">${tipLabel('Google Maps Local Pack (GEO) Benchmarks', 'local_pack')}</h3>
              <span class="source-tag">serper.google.serp.places ($0.001/query)</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Local Query</th><th class="num">Your Map Rank</th><th>Current Top 3 Map Pack Leaders (Rating · Reviews)</th></tr></thead>
                <tbody>
                  ${lp.map(q => `
                    <tr>
                      <td><strong>${esc(q.query)}</strong><br/><span style="font-size:0.74rem;color:var(--muted);">${esc(q.location)}</span></td>
                      <td class="num">${q.myRank ? `<span class="badge badge-pass">#${q.myRank}</span>` : '<span class="badge badge-fail">Not in Top 10</span>'}</td>
                      <td>
                        ${q.places.slice(0, 3).map((p, i) => `
                          <div style="font-size:0.8rem;margin-bottom:3px;">
                            <span class="mono">#${i + 1}</span> <strong>${esc(p.title)}</strong>
                            ${p.isSelf ? '<span class="badge badge-pass">YOU</span>' : ''}
                            <span style="color:var(--muted);">· ${p.rating ? `${p.rating}★ (${p.ratingCount} reviews)` : 'No reviews yet'}</span>
                          </div>
                        `).join('')}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}

        ${compReviews.length ? `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <h3 class="panel-title" style="margin:0;">${tipLabel('Competitor Google Reviews Miner (Map Pack Leaders)', 'comp_reviews')}</h3>
              <span class="source-tag">serper.google.serp.reviews ($0.001/business)</span>
            </div>
            <p class="panel-subtitle">Real customer reviews from Littleton Map Pack leaders — mine their exact praise/pain-point phrases for your homepage & GBP Q&A.</p>
            <div class="ad-grid">
              ${compReviews.map(cr => `
                <div class="ad-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong>${esc(cr.business)}</strong>
                    <span class="badge badge-pass">${cr.rating}★ (${cr.ratingCount} reviews)</span>
                  </div>
                  ${(cr.reviews || []).slice(0, 3).map(r => `
                    <div style="font-size:0.79rem;color:var(--ink-2);border-top:1px solid var(--rule);padding-top:6px;">
                      <strong>${esc(r.author)}</strong> (${r.rating}★ · ${esc(r.date)}): "${esc(r.snippet)}${(r.snippet || '').length >= 235 ? '…' : ''}"
                    </div>
                  `).join('')}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${metaAds.length ? `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <h3 class="panel-title" style="margin:0;">${tipLabel('Competitor Meta Ad Library Spy (Live Active Ads)', 'meta_ads')}</h3>
              <span class="source-tag">crawl4ai.meta-ads.library.advertiser ($0.00165/advertiser)</span>
            </div>
            <p class="panel-subtitle">Live active Facebook & Instagram ads running right now for DistroPixel’s direct paid-social agency competitors.</p>
            <div class="ad-grid">
              ${metaAds.map(ma => `
                <div class="ad-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong class="mono">${esc(ma.competitor)}</strong>
                    <span class="badge badge-pass">${ma.activeCount} active ads sampled</span>
                  </div>
                  ${(ma.ads || []).slice(0, 2).map(ad => `
                    <div style="font-size:0.79rem;color:var(--ink-2);border-top:1px solid var(--rule);padding-top:7px;">
                      <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:3px;">
                        <span class="badge badge-neutral">${esc(ad.format || 'ad')}</span>
                        ${ad.cta ? `<span class="badge badge-warn">CTA: ${esc(ad.cta)}</span>` : ''}
                      </div>
                      <div>${esc(ad.body || '(Creative-only / video hook)')}</div>
                      ${ad.adUrl ? `<a class="ext-link mono" style="font-size:0.71rem;" href="${esc(ad.adUrl)}" target="_blank" rel="noopener">Inspect in Meta Ad Library ↗</a>` : ''}
                    </div>
                  `).join('')}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="broadsheet-split">
          <div class="panel">
            <h3 class="panel-title">Top Cited Pages Across ChatGPT Runs</h3>
            <p class="panel-subtitle">Your Step 12 outreach target list — the exact URLs AI leans on.</p>
            <div class="table-wrap">
              <table>
                <thead><tr><th class="num">Cited</th><th>Domain & Page</th></tr></thead>
                <tbody>
                  ${ai.topCitedPages.map(c => `
                    <tr>
                      <td class="num"><span class="badge ${c.domain.includes(site.meta.domain) ? 'badge-pass' : 'badge-neutral'}">${c.count}x</span></td>
                      <td><div class="mono" style="font-weight:600;">${esc(c.domain)}</div><a class="ext-link" style="font-size:0.76rem;word-break:break-all;" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.url)}</a></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="panel">
            <h3 class="panel-title">Brand Accuracy Check (3 Live Runs)</h3>
            <p class="panel-subtitle">Asked: "What is ${esc(site.meta.brand)} (${esc(site.meta.domain)}) and who is it for?"</p>
            <div class="stack-sm">
              ${ai.brandChecks.map(bc => `
                <div style="padding:12px;background:var(--paper);border:1px solid var(--rule);font-size:0.81rem;">
                  <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                    <strong>Run ${bc.run}</strong>
                    <span class="badge ${bc.brandNamed ? 'badge-pass' : 'badge-fail'}">${bc.brandNamed ? 'Recognized' : 'Missed'} · ${bc.siteCited ? 'Cited' : 'Uncited'}</span>
                  </div>
                  <div style="color:var(--ink-2);">${esc((bc.text || '').slice(0, 290))}…</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- STEPS 6 & 7 ---
  function renderStep67(site) {
    const b = site.step6;
    const storageKey = `treg_brief_${site.meta.domain}`;
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Steps 6 & 7 · Content Brief & Zero-Hallucination Draft Guardrails</p>
            <h2 class="section-title">${esc(site.meta.domain)} — #1 Priority Page Brief</h2>
          </div>
          <span class="source-tag">Target: ${esc(b.targetKeyword)} · ${fmtInt(b.volume)}/mo · KD ${b.kd}</span>
        </div>
        <div class="broadsheet-split">
          <div class="panel">
            <span class="badge badge-pass">Recommended Next Page</span>
            <h3 class="panel-title" style="margin-top:10px;font-size:1.35rem;">${esc(b.title)}</h3>
            <p class="panel-subtitle">${esc(b.why)}</p>
            <div class="panel-hairline mt-16">
              <h4 class="panel-title">Proposed H2 Outline</h4>
              <ol style="padding-left:20px;margin:10px 0 0;display:flex;flex-direction:column;gap:8px;font-size:0.88rem;">
                ${b.headings.map(h => `<li>${esc(h)}</li>`).join('')}
              </ol>
            </div>
          </div>
          <div class="panel">
            <h3 class="panel-title">Step 7 · Facts Only You Can Supply</h3>
            <p class="panel-subtitle">Never let AI guess prices, timelines, or case-study numbers. Check off each fact as you supply it.</p>
            <div>
              ${b.ownerQuestions.map((q, i) => `
                <label class="checklist-item">
                  <input type="checkbox" data-check-store="${storageKey}" data-check-idx="${i}" ${saved[i] ? 'checked' : ''} />
                  <span>${esc(q)}</span>
                </label>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- STEP 8 ---
  function renderStep8(site) {
    const rows = site.step8 || [];
    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Step 8 · Content Refresh & Decay · Search Console 3m vs Prior 3m</p>
            <h2 class="section-title">${esc(site.meta.domain)} — Pages Losing Clicks or Impressions</h2>
          </div>
          <span class="source-tag">google-search-console · Add only; remove nothing</span>
        </div>
        <div class="panel">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Page</th><th class="num">Recent Clicks</th><th class="num">Prior Clicks</th><th class="num">Click Delta</th><th class="num">Recent Imps</th><th class="num">Prior Imps</th><th class="num">Imp Delta</th></tr></thead>
              <tbody>
                ${rows.map(r => `
                  <tr>
                    <td class="mono">${esc(shortPath(r.page, site.meta.domain))}</td>
                    <td class="num">${fmtInt(r.recentClicks)}</td>
                    <td class="num">${fmtInt(r.priorClicks)}</td>
                    <td class="num"><span class="${r.clickDelta < 0 ? 'delta-down' : 'delta-flat'}">${r.clickDelta > 0 ? '+' : ''}${fmtInt(r.clickDelta)}</span></td>
                    <td class="num">${fmtInt(r.recentImpressions)}</td>
                    <td class="num">${fmtInt(r.priorImpressions)}</td>
                    <td class="num"><span class="${r.impressionDelta < 0 ? 'delta-down' : 'delta-up'}">${r.impressionDelta > 0 ? '+' : ''}${fmtInt(r.impressionDelta)}</span></td>
                  </tr>
                `).join('') || '<tr><td colspan="7">No decaying pages detected in this window.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // --- STEP 9 ---
  function renderStep9(site) {
    const s9 = site.step9;
    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Step 9 · Internal Link Architecture · Sitemap Crawl</p>
            <h2 class="section-title">${esc(site.meta.domain)} — Orphan Pages & Contextual Link Plan</h2>
          </div>
          <span class="source-tag">${s9.inlinks.filter(x => x.inlinks === 0).length} zero-inlink sitemap URLs detected</span>
        </div>
        <div class="broadsheet-split">
          <div class="panel">
            <h3 class="panel-title">Priority Internal Link Additions</h3>
            <div class="fix-list">
              ${s9.suggestions.map((l, i) => `
                <div class="fix-row">
                  <span class="fix-priority fix-P1">L${i + 1}</span>
                  <div>
                    <p class="fix-title">From <span class="mono">${esc(l.from)}</span></p>
                    <p class="fix-evidence"><strong>To:</strong> <span class="mono">${esc(l.to)}</span> · <strong>Anchor:</strong> <span class="badge badge-neutral">${esc(l.anchor)}</span></p>
                    <p class="fix-action">${esc(l.sentence)}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="panel">
            <h3 class="panel-title">Lowest-Inlink Sitemap Pages</h3>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Sitemap Page</th><th class="num">Inlinks</th><th class="num">Depth</th></tr></thead>
                <tbody>
                  ${s9.inlinks.slice(0, 16).map(x => `
                    <tr>
                      <td class="mono">${esc(shortPath(x.url, site.meta.domain))}</td>
                      <td class="num"><span class="badge ${x.inlinks === 0 ? 'badge-fail' : x.inlinks <= 2 ? 'badge-warn' : 'badge-pass'}">${x.inlinks}</span></td>
                      <td class="num mono">${x.depth === null ? '—' : x.depth}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- STEPS 10–12: PUBLISH, OUTREACH CONTACTS & COMMUNITY MONITOR ---
  function renderStep1012(site) {
    const pubKey = `treg_pub_${site.meta.domain}`;
    const savedPub = JSON.parse(localStorage.getItem(pubKey) || '{}');
    const v2 = site.enriched?.v2 || {};
    const contacts = v2.outreachContacts || [];
    const reddit = v2.communityMonitor?.redditThreads || [];
    const yt = v2.communityMonitor?.youtubeVideos || [];
    const pubChecks = [
      'Inspect published URL in Search Console (index status + Google canonical matches user canonical).',
      'Confirm URL is in sitemap.xml and linked from at least 2 existing indexed pages (Step 9).',
      'Verify live rendered HTML title & first paragraph match approved draft — zero [NEED] placeholders.',
      'Check Bing indexing & submit via IndexNow (use Request Indexing in GSC for Google).',
      'Log exact publish date in log.md and schedule 28-day before/after Search Console review.',
    ];
    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Steps 10, 11 & 12 · Publish Safety, Outreach Contacts & Reddit/YouTube Monitor</p>
            <h2 class="section-title">${esc(site.meta.domain)} — Citation Outreach & Community Play</h2>
          </div>
          <span class="source-tag">Tomba Emails + Reddit SERPs + Serper YouTube Videos</span>
        </div>

        <div class="broadsheet-split">
          <div class="panel">
            <h3 class="panel-title">Step 12 · Off-Site Mention Targets & Draft Pitches</h3>
            <div class="stack-sm">
              ${site.step12.map((m, idx) => `
                <div style="padding:14px 16px;border:1px solid var(--rule);background:var(--paper);">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px;">
                    <strong>${esc(m.site)}</strong>
                    <button class="copy-btn" data-copy-pitch="${idx}">Copy Pitch</button>
                  </div>
                  <div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;">
                    ${esc(m.type)} · <a class="ext-link mono" href="${esc(m.targetUrl)}" target="_blank" rel="noopener">${esc(m.targetUrl)}</a>
                  </div>
                  <p style="font-size:0.83rem;margin:0;color:var(--ink-2);" id="pitch-${idx}">${esc(m.pitch)}</p>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="stack-md">
            <div class="panel">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <h3 class="panel-title" style="margin:0;">${tipLabel('Verified Outreach Contacts (Tomba)', 'outreach_emails')}</h3>
                <span class="source-tag">tomba.companies.emails.list</span>
              </div>
              <div class="stack-sm">
                ${contacts.map(c => `
                  <div style="padding:10px 12px;border:1px solid var(--rule);background:var(--paper);font-size:0.8rem;">
                    <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                      <strong class="mono">${esc(c.domain)}</strong>
                      <span class="badge ${c.emails?.length ? 'badge-pass' : 'badge-neutral'}">${c.totalFound || 0} found</span>
                    </div>
                    ${(c.emails || []).length ? c.emails.map(e => `
                      <div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-top:1px solid var(--rule);">
                        <span class="mono">${esc(e.email)}</span>
                        <span style="color:var(--muted);">${esc(e.name)}${e.position ? ` · ${esc(e.position)}` : ''}</span>
                      </div>
                    `).join('') : '<div style="color:var(--muted);">Use site contact form / editorial submission page.</div>'}
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="panel">
              <h3 class="panel-title">Step 10 · Pre- & Post-Publish Safety Gate</h3>
              <div>
                ${pubChecks.map((c, i) => `
                  <label class="checklist-item">
                    <input type="checkbox" data-check-store="${pubKey}" data-check-idx="${i}" ${savedPub[i] ? 'checked' : ''} />
                    <span>${esc(c)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <h3 class="panel-title" style="margin:0;">${tipLabel('Reddit & YouTube AI-Citation Thread Monitor (Step 12 Community Play)', 'community_monitor')}</h3>
            <span class="source-tag">${reddit.length} Reddit Threads · ${yt.length} YouTube Videos</span>
          </div>
          <p class="panel-subtitle">Playbook rule: One honest founder reply from your own account (check subreddit self-promotion rules first — never stage threads or buy mentions).</p>
          <div class="broadsheet-split">
            <div>
              <h4 class="panel-title" style="font-size:0.95rem;margin-bottom:10px;">Active Reddit Threads Ranking in Google US</h4>
              <div class="stack-sm">
                ${reddit.map(r => `
                  <div style="padding:11px 13px;border:1px solid var(--rule);background:var(--paper);font-size:0.81rem;">
                    <div style="margin-bottom:4px;"><span class="badge badge-warn">${esc(r.subreddit)}</span> <span style="font-size:0.72rem;color:var(--muted);">${esc(r.query)}</span></div>
                    <a class="ext-link" href="${esc(r.url)}" target="_blank" rel="noopener"><strong>${esc(r.title)}</strong></a>
                    <div style="font-size:0.76rem;color:var(--ink-2);margin-top:3px;">${esc(r.snippet)}</div>
                  </div>
                `).join('') || '<p class="panel-subtitle">No Reddit threads captured.</p>'}
              </div>
            </div>
            <div>
              <h4 class="panel-title" style="font-size:0.95rem;margin-bottom:10px;">Top Ranking YouTube Videos</h4>
              <div class="stack-sm">
                ${yt.map(v => `
                  <div style="padding:11px 13px;border:1px solid var(--rule);background:var(--paper);font-size:0.81rem;">
                    <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:3px;">
                      <span class="badge badge-neutral">${esc(v.channel || 'YouTube')}</span>
                      <span class="mono" style="font-size:0.71rem;color:var(--muted);">${esc(v.publishedAt)} ${v.duration ? `· ${esc(v.duration)}` : ''}</span>
                    </div>
                    <a class="ext-link" href="${esc(v.url)}" target="_blank" rel="noopener"><strong>${esc(v.title)}</strong></a>
                    <div style="font-size:0.76rem;color:var(--ink-2);margin-top:3px;">${esc(v.description)}</div>
                  </div>
                `).join('') || '<p class="panel-subtitle">No YouTube videos captured.</p>'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --- DATA SOURCES & TREG TELEMETRY ---
  function renderSources() {
    return `
      <div class="stack-md">
        <div class="section-header">
          <div>
            <p class="eyebrow">Full Provenance · Treg CLI v1.1.1 Telemetry & Endpoint Ledger</p>
            <h2 class="section-title">All ${DATA.dataSourcesCatalog.length} Live Data Sources Behind This Dossier</h2>
          </div>
          <span class="source-tag">Total Spent: $${DATA.tregCostSummary.totalSpentUsd.toFixed(4)} · Credit Left: $${DATA.tregCostSummary.endingBalanceUsd.toFixed(4)}</span>
        </div>

        <div class="panel">
          <h3 class="panel-title">Connected APIs & Treg Catalog Endpoints</h3>
          <p class="panel-subtitle">Every number in this dashboard is pulled live from the endpoints below — zero fabricated or estimated metrics.</p>
          ${window.SEOGEO_UI ? window.SEOGEO_UI.filterShell(DATA.dataSourcesCatalog.map(s=>`<article class="source-row" data-ui-item data-ui-category="${/Google Search Console|Google Analytics|Google Business Profile/i.test(s.provider)?'google':/ai[-_]|chatgpt|gemini|perplexity|claude/i.test(s.endpoint)?'ai':'research'}"><div><strong>${esc(s.provider)}</strong><p class="mono">${esc(s.endpoint)}</p><p>${esc(s.category)} · ${esc(s.auth)} · ${esc(s.cost)}</p><p>${esc(s.metrics)}</p></div></article>`).join(''),'Saved sources',[['all','All'],['google','Google'],['ai','AI answers'],['research','Research']]) : `<div class="table-wrap">
            <table>
              <thead><tr><th>Provider</th><th>Treg Endpoint ID</th><th>Category</th><th>Auth</th><th>Cost</th><th>Metrics Provided</th></tr></thead>
              <tbody>
                ${DATA.dataSourcesCatalog.map(s => `
                  <tr>
                    <td><strong>${esc(s.provider)}</strong></td>
                    <td class="mono" style="font-size:0.74rem;">${esc(s.endpoint)}</td>
                    <td><span class="badge badge-neutral">${esc(s.category)}</span></td>
                    <td style="font-size:0.78rem;">${esc(s.auth)}</td>
                    <td class="mono">${esc(s.cost)}</td>
                    <td style="font-size:0.8rem;color:var(--ink-2);">${esc(s.metrics)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>`}
        </div>

        <div class="panel">
          <h3 class="panel-title">Treg Spend Breakdown (Both Properties Combined)</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Execution Phase</th><th>Scope</th><th class="num">Metered Cost</th></tr></thead>
              <tbody>
                ${DATA.tregCostSummary.meteredBreakdown.map(r => `
                  <tr>
                    <td><strong>${esc(r.step)}</strong></td>
                    <td style="color:var(--ink-2);">${esc(r.notes)}</td>
                    <td class="num mono">$${r.costUsd.toFixed(3)}</td>
                  </tr>
                `).join('')}
                <tr class="self-row">
                  <td colspan="2"><strong>Total Treg Spend (Both Sites · Remaining Promotional Credit: $${DATA.tregCostSummary.endingBalanceUsd.toFixed(4)})</strong></td>
                  <td class="num mono"><strong>$${DATA.tregCostSummary.totalSpentUsd.toFixed(4)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    hideTip(true);
    document.body.setAttribute('data-site', state.mode);
    document.querySelectorAll('.site-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
    document.querySelectorAll('.step-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === state.tab));

    const root = document.getElementById('appRoot');
    const site = DATA.sites[state.mode];
    let html = '';

    if (state.tab === 'overview') html = renderOverview(site)+(window.SEOGEO_UI?.searchCards(site.step1.daily)||'');
    else if (state.tab === 'step1') html = renderStep1(site);
    else if (state.tab === 'step2') html = renderStep2(site);
    else if (state.tab === 'step3') html = renderStep3(site);
    else if (state.tab === 'step4') html = renderStep4(site);
    else if (state.tab === 'step5') html = renderStep5(site);
    else if (state.tab === 'step67') html = renderStep67(site);
    else if (state.tab === 'step8') html = renderStep8(site);
    else if (state.tab === 'step9') html = renderStep9(site);
    else if (state.tab === 'step1012') html = renderStep1012(site);
    else if (state.tab === 'sources') html = renderSources();

    html += `
      <footer class="footer-note">
        <span>Powered by <strong>Treg CLI v1.1.1</strong> (GSC, GA4, Moz, Serpstat, DataForSEO, Crawl4AI, Cloro ChatGPT/Gemini/AI Mode, Perplexity Sonar, Serper Places) · ${new Date(DATA.generatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}.</span>
        <span class="mono">reports/${state.mode}/* · reports/DATA-SOURCES.md</span>
      </footer>
    `;

    root.innerHTML = html;
    document.querySelectorAll('[data-report-link]').forEach(a=>a.href='/reports/'+state.mode+'/');
    document.querySelectorAll('[data-markdown-link]').forEach(a=>a.href='/reports/'+state.mode+'/implementation-dossier.md');
    document.querySelectorAll('[data-offline-link]').forEach(a=>a.href='/downloads/'+state.mode+'-dashboard.html');
    bindDynamicEvents();
    wireChartTooltips();
    wireMetricTips();
  }

  function bindDynamicEvents() {
    document.querySelectorAll('[data-chart-metric]').forEach(btn => {
      btn.addEventListener('click', () => { state.chartMetric = btn.dataset.chartMetric; render(); });
    });
    document.querySelectorAll('[data-qfilter]').forEach(btn => {
      btn.addEventListener('click', () => { state.qFilter = btn.dataset.qfilter; render(); });
    });
    const qIn = document.getElementById('qSearchInput');
    if (qIn) {
      qIn.addEventListener('input', (e) => {
        state.qSearch = e.target.value; render();
        const el = document.getElementById('qSearchInput');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }
    const kwIn = document.getElementById('kwSearchInput');
    if (kwIn) {
      kwIn.addEventListener('input', (e) => {
        state.kwSearch = e.target.value; render();
        const el = document.getElementById('kwSearchInput');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }
    document.querySelectorAll('[data-kwsort]').forEach(btn => {
      btn.addEventListener('click', () => { state.kwSort = btn.dataset.kwsort; render(); });
    });
    document.querySelectorAll('[data-serp-idx]').forEach(btn => {
      btn.addEventListener('click', () => { state.serpIdx = Number(btn.dataset.serpIdx); render(); });
    });
    document.querySelectorAll('[data-toggle-ai]').forEach(btn => {
      btn.addEventListener('click', () => btn.closest('.ai-q-card').classList.toggle('open'));
    });
    document.querySelectorAll('[data-check-store]').forEach(cb => {
      cb.addEventListener('change', () => {
        const key = cb.dataset.checkStore;
        const idx = cb.dataset.checkIdx;
        const cur = JSON.parse(localStorage.getItem(key) || '{}');
        cur[idx] = cb.checked;
        localStorage.setItem(key, JSON.stringify(cur));
      });
    });
    document.querySelectorAll('[data-copy-pitch]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const idx = btn.dataset.copyPitch;
        const txt = document.getElementById(`pitch-${idx}`)?.textContent || '';
        try { await window.SEOGEO_UI.copy(btn,txt); } catch { btn.title='Copy failed. Select the pitch text to copy it manually.'; }
      });
    });
  }

  document.querySelectorAll('.site-btn').forEach(btn => {
    btn.addEventListener('click', () => { state.mode = btn.dataset.mode; state.serpIdx = 0; render(); });
  });
  document.querySelectorAll('.step-tab').forEach(tab => {
    tab.addEventListener('click', () => { state.tab = tab.dataset.tab; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  });

  render();
})();
