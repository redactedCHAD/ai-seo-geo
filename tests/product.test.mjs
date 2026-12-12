import {test,before} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
before(()=>execFileSync(process.execPath,['scripts/build-product.mjs'],{stdio:'pipe'}));
test('both complete dashboards preserve all original tabs and sample evidence',async()=>{
 const page=await fs.readFile('publish/dashboard/index.html','utf8');
 const expected=['overview','step1','step2','step3','step4','step5','step67','step8','step9','step1012','sources'];
 assert.deepEqual([...page.matchAll(/data-tab="([^"]+)"/g)].map(m=>m[1]),expected);
 assert.equal(await fs.readFile('publish/dashboard/data.js','utf8'),await fs.readFile('dashboard/data.js','utf8'));
 for(const key of ['distropixel','seolittleton']){
  const offline=await fs.readFile(`publish/downloads/${key}-dashboard.html`,'utf8');
  assert.ok(offline.includes(`data-default-site="${key}"`));assert.ok(offline.includes('window.SEO_DASHBOARD_DATA'));
  assert.ok(offline.includes('data:font/woff2;base64,'));
  const report=await fs.readFile(`publish/reports/${key}/index.html`,'utf8');
  assert.ok(report.includes('Print / save PDF'));assert.ok(report.includes('implementation-dossier.md'));
  const md=await fs.readFile(`publish/reports/${key}/implementation-dossier.md`,'utf8');
  assert.ok(md.includes('Step 1'));assert.ok(md.includes('[NEED'));
 }
});
test('public output excludes raw collectors, credentials and private jobs',async()=>{
 const names=await fs.readdir('publish');for(const denied of ['data','scripts','worker','backend','.env','.git','node_modules'])assert.ok(!names.includes(denied));
 assert.ok(names.includes('dashboard'));assert.ok(names.includes('reports'));
});
test('source guide covers every requested category and all 21 expanded capabilities',async()=>{
 const code=await fs.readFile('site/sources.js','utf8'),window={};new Function('window',code)(window);
 assert.equal(window.AUDIT_SOURCES.length,10);assert.equal(window.EXPANDED_AI.length,21);
 const providers=new Set(window.AUDIT_SOURCES.flatMap(x=>x.providers));
 for(const name of ['google-search-console','google-analytics','moz','serpstat','dataforseo','se-ranking','cloro','crawl4ai','serper','local-falcon','tomba'])assert.ok(providers.has(name));
 for(const name of providers)assert.ok((await fs.stat(`site/providers/${name}.png`)).size>100);
});
