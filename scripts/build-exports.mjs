import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE = 'C:/Users/zbail/.gemini/antigravity/scratch/treg-workspace';
const dashDir = path.join(WORKSPACE, 'dashboard');
const expDir = path.join(WORKSPACE, 'exports');
fs.mkdirSync(expDir, { recursive: true });

// 1. Self-contained single-file standalone HTML (for attachment & offline viewing)
const html = fs.readFileSync(path.join(dashDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dashDir, 'styles.css'), 'utf8');
const dataJs = fs.readFileSync(path.join(dashDir, 'data.js'), 'utf8');
const appJs = fs.readFileSync(path.join(dashDir, 'app.js'), 'utf8');

const standalone = html
  .replace('<link rel="stylesheet" href="./styles.css" />', `<style>\n${css}\n</style>`)
  .replace('<script src="./data.js"></script>', `<script>\n${dataJs}\n</script>`)
  .replace('<script src="./app.js"></script>', `<script>\n${appJs}\n</script>`);

fs.writeFileSync(path.join(expDir, 'ai-seo-dossier-standalone.html'), standalone);

// 2. Email-safe inline-CSS HTML body summary
const parsedData = JSON.parse(dataJs.replace(/^window\.SEO_DASHBOARD_DATA\s*=\s*/, '').replace(/;\s*$/, ''));
const dp = parsedData.sites.distropixel;
const sl = parsedData.sites.seolittleton;

function siteEmailBlock(s, accent) {
  const k = s.kpis;
  const et = s.step5.engineTotals;
  const peers = s.step4.marketBenchmarks || [];
  const mob = (s.enriched.lighthouse || []).find(l => l.device === 'mobile') || {};
  const desk = (s.enriched.lighthouse || []).find(l => l.device === 'desktop') || {};
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#FBF9F4;border:1px solid #DDD6C8;border-top:3px solid ${accent};margin-bottom:24px;">
      <tr><td style="padding:20px 24px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${accent};margin-bottom:4px;">${s.meta.domain}</div>
        <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;color:#161513;">${s.meta.brand} — ${s.meta.tagline}</h2>
        <p style="margin:0 0 16px;font-size:13px;color:#4A463F;">${s.meta.what}</p>

        <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #161513;border-bottom:1px solid #BEB6A6;margin-bottom:16px;font-size:13px;">
          <tr>
            <td style="border-right:1px solid #DDD6C8;"><strong>GSC (90d)</strong><br/>${k.clicks} clicks · ${k.impressions.toLocaleString()} imps<br/><span style="color:#756F65;font-size:11px;">Avg pos ${k.position.toFixed(1)}</span></td>
            <td style="border-right:1px solid #DDD6C8;"><strong>Moz Authority</strong><br/>DA ${k.mozDa} · PA ${k.mozPa}<br/><span style="color:#756F65;font-size:11px;">${k.mozLinkingRootDomains} linking RDs</span></td>
            <td style="border-right:1px solid #DDD6C8;"><strong>4-Engine AEO</strong><br/>GPT ${et.chatgpt.named}/${et.chatgpt.total} · Pplx ${et.perplexity.named}/${et.perplexity.total}<br/><span style="color:#756F65;font-size:11px;">Gem ${et.gemini.named}/${et.gemini.total} · AIMode ${et.googleAiMode.named}/${et.googleAiMode.total}</span></td>
            <td><strong>Lighthouse CWV</strong><br/>Mob ${mob.scores?.performance ?? '—'}/100 (${mob.cwv?.lcp?.displayValue || '—'})<br/><span style="color:#756F65;font-size:11px;">Desk ${desk.scores?.performance ?? '—'}/100 (CLS ${desk.cwv?.cls?.displayValue || '—'})</span></td>
          </tr>
        </table>

        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#756F65;margin-bottom:6px;">Top Priority Fixes (Evidence-Backed)</div>
        <ul style="margin:0 0 14px;padding-left:18px;font-size:13px;color:#161513;">
          ${s.step2.rankedFixes.slice(0, 4).map(f => `<li style="margin-bottom:6px;"><strong>[${f.priority}] ${f.title}</strong> — ${f.action} <span style="color:#756F65;font-size:11px;">(${f.source})</span></li>`).join('')}
        </ul>

        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#756F65;margin-bottom:6px;">Market Peer Authority Benchmarks (Moz + Serpstat)</div>
        <table width="100%" cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-size:12px;border-top:1px solid #161513;">
          <tr style="background:#EFECE3;text-align:left;"><th>Domain</th><th>Moz DA</th><th>PA</th><th>Spam</th><th>Moz RDs</th><th>Est. Traffic</th></tr>
          ${peers.map(p => `<tr style="border-bottom:1px solid #DDD6C8;${p.isSelf ? 'background:#E4F2EC;font-weight:700;' : ''}"><td>${p.domain}${p.isSelf ? ' (YOU)' : ''}</td><td>${p.mozDa ?? '—'}</td><td>${p.mozPa ?? '—'}</td><td>${p.mozSpamScore === -1 ? 'Clean' : p.mozSpamScore}</td><td>${p.mozLinkingRootDomains ?? '—'}</td><td>${p.serpstatTraffic ?? '—'}</td></tr>`).join('')}
        </table>
      </td></tr>
    </table>
  `;
}

const emailBody = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>AEO / SEO / GEO Dossier — DistroPixel.com & SEOlittleton.com</title></head>
<body style="margin:0;padding:24px;background:#F6F3EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#161513;">
  <table width="100%" max-width="760" align="center" cellpadding="0" cellspacing="0" style="max-width:760px;margin:0 auto;">
    <tr><td style="padding-bottom:18px;border-bottom:2px solid #161513;">
      <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#756F65;">TREG 12-STEP AI SEO PLAYBOOK · DEC 12, 2026</div>
      <h1 style="margin:6px 0 4px;font-family:Georgia,serif;font-size:28px;color:#161513;">AEO / SEO / GEO Intelligence Dossier</h1>
      <p style="margin:0;font-size:13px;color:#4A463F;">Live data from 15 Treg endpoints (GSC, GA4, Moz, Serpstat, DataForSEO, Crawl4AI, Cloro ChatGPT/Gemini/AI Mode, Perplexity Sonar, Serper Places). Total Treg metered spend: <strong>$${parsedData.tregCostSummary.totalSpentUsd.toFixed(4)}</strong> ($${parsedData.tregCostSummary.endingBalanceUsd.toFixed(4)} credit left). Open the attached <code>ai-seo-dossier-standalone.html</code> for the full interactive dashboard with hover/click metric tooltips.</p>
    </td></tr>
    <tr><td style="padding-top:20px;">
      ${siteEmailBlock(sl, '#1A6B4F')}
      ${siteEmailBlock(dp, '#C83E2B')}
    </td></tr>
    <tr><td style="padding-top:12px;border-top:1px solid #BEB6A6;font-size:11px;color:#756F65;">
      Data Sources: Google Search Console OAuth (free), Google Analytics 4 OAuth (free), Moz Links API (moz.web.url.metrics), Serpstat (keywords, domain overview, backlinks), DataForSEO (ranked keywords, Lighthouse v13.4, Perplexity Sonar), Crawl4AI (Google US SERP), Cloro (ChatGPT US, Google Gemini, Google AI Mode), Serper (Google Maps Places).
    </td></tr>
  </table>
</body>
</html>`;

fs.writeFileSync(path.join(expDir, 'email-body.html'), emailBody);

// 3. GitHub README.md
fs.writeFileSync(path.join(WORKSPACE, 'README.md'), `# AEO / SEO / GEO Intelligence Dossier — DistroPixel.com & SEOlittleton.com

Live 12-step **Treg AI SEO Playbook** audit and interactive dashboard for **DistroPixel.com** and **SEOlittleton.com**, backed by 15 live Treg endpoints and connected Google OAuth accounts.

## Quick Start
- Open \`exports/ai-seo-dossier-standalone.html\` directly in any browser (zero dependencies), **or**
- Run \`node scripts/serve-dashboard.mjs\` and visit \`http://localhost:4173\`.

## Live Data Sources & Treg Spend (\`$0.4287\` of \`$1.00\` credit)
- **Google Search Console OAuth (Free):** 90-day baselines, brand/non-brand split, striking distance, URL inspections, 3m vs prior 3m decay
- **Google Analytics 4 OAuth (Free):** 90-day acquisition channels including verified **AI Assistant** referral traffic
- **Moz Links API (\`moz.web.url.metrics\`):** Domain Authority, Page Authority, Spam Score & Linking Root Domains vs market peers
- **Serpstat (\`serpstat.google.keywords.*\`, \`domain.overview\`, \`backlinks.summary\`):** US volume, KD, CPC, search intent & market traffic benchmarks
- **DataForSEO (\`ranked_keywords\`, \`on-page-lighthouse-live-json\`, \`perplexity-llm-responses-live\`):** Competitor keyword gaps, Mobile/Desktop Lighthouse v13.4 Core Web Vitals, and live Perplexity Sonar answers
- **Cloro (\`chatgpt.scrape\`, \`gemini.scrape\`, \`google.serp.ai_mode\`):** Live 4-engine AEO visibility & citation audits
- **Crawl4AI (\`treg.google.serp.organic\`):** Live Google US top-10 SERPs
- **Serper (\`serper.google.serp.places\`):** Live Google Maps Local Pack rankings & competitor review benchmarks

## Folder Structure
- \`dashboard/\` — Interactive editorial dashboard with hover/click metric tooltips & full data-source provenance
- \`exports/ai-seo-dossier-standalone.html\` — Single-file offline HTML bundle (email-attachment ready)
- \`exports/email-body.html\` — Inline-CSS email-client-safe HTML summary
- \`reports/distropixel/\` & \`reports/seolittleton/\` — All 12-step playbook markdown & CSV deliverables + \`authority-aeo-geo.md\`
- \`reports/DATA-SOURCES.md\` — Complete endpoint & cost provenance ledger
- \`scripts/\` — Reproducible Treg data collectors & report builders
`);

console.log('Built exports/ai-seo-dossier-standalone.html, exports/email-body.html, and README.md!');
