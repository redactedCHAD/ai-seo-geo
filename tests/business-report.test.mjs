import {test} from 'node:test';
import assert from 'node:assert/strict';
import {businessModel,businessOverview,businessPlan,businessSignals} from '../tool/business-report.mjs';
import {readFile} from 'node:fs/promises';
import {businessSample} from '../tool/business-sample.mjs';
import {renderStep} from '../tool/presentation.mjs';

test('public business sample uses only OG published observations and renders all twelve sections',async()=>{
 const raw=await readFile('dashboard/data.js','utf8'),saved=JSON.parse(raw.replace(/^window\.SEO_DASHBOARD_DATA\s*=\s*/,'').replace(/;\s*$/,'')),d=saved.sites.distropixel,original=JSON.stringify(d),r=businessSample(d);
 assert.equal(r.job.config.url,'https://distropixel.com/');assert.equal(r.job.summary.insights.lighthouse[0].scores.performance,d.kpis.mobilePerf);assert.equal(r.job.summary.insights.authority[0].referringDomains,d.kpis.mozLinkingRootDomains);assert.equal(JSON.stringify(d),original);assert.ok(!JSON.stringify(r).includes('owner_id'));assert.ok(r.job.summary.insights.coverageNotes.some(n=>n.reason.includes('No new scan')));
 for(let step=1;step<=12;step++)assert.ok(renderStep(step,r.job.summary,r.findings).length>50);
 for(const row of r.evidence)assert.equal(Buffer.byteLength(r.sampleEvidence[row.id].body),row.bytes);
});

test('owner priorities group repeated issues, retain all evidence and keep Google requests optional',()=>{
 const findings=[{title:'Duplicate title',category:'content',severity:'medium',recommendation:'Review titles',url:'https://example.com/a',detail:'Also /b',evidence_id:'a'},{title:'Duplicate title',category:'content',severity:'high',recommendation:'Review titles',url:'https://example.com/b',detail:'Also /a',evidence_id:'b'},{title:'Add Search Console evidence',category:'input',severity:'high'}];
 const original=JSON.stringify(findings),summary={insights:{lighthouse:[],narrative:{priorities:[{title:'Draft idea',detail:'Verify first',evidenceIds:['c']}]}}};
 const m=businessModel(summary,findings,'example.com');assert.equal(m.actions.length,2);assert.equal(m.actions[0].severity,'high');assert.equal(m.actions[0].items.length,2);assert.deepEqual(m.actions[0].evidenceIds,['a','b']);assert.equal(JSON.stringify(findings),original);
 const html=businessOverview(summary,findings,'example.com');assert.ok(html.includes('2 findings grouped'));assert.ok(!html.includes('Add Search Console evidence'));assert.ok(html.includes('GSC and GA4 are optional'));assert.ok(html.includes('AI draft'));assert.ok(businessPlan(summary,findings,'example.com').includes('Next 30–90 days'));
});

test('AI inclusion counts brand presence, excludes incomplete and unknown classifications, preserves real zero',()=>{
 const summary={insights:{answers:[{engine:'ChatGPT',status:'complete',named:false,cited:false},{engine:'Claude',status:'failed',named:null,cited:null},{engine:'Gemini',status:'complete',named:false,cited:null},{engine:'Perplexity',status:'complete',named:false,cited:true}]}};
 const m=businessModel(summary);assert.equal(m.answers.length,3);assert.equal(m.known.length,2);assert.equal(m.visible,1);
 const signals=businessSignals(summary);assert.ok(signals.includes('0 / 1'));assert.ok(signals.includes('Gemini · Unknown'));assert.ok(signals.includes('1 / 1'));
 assert.equal(businessModel({insights:{answers:[summary.insights.answers[0]]}}).visible,0);
});

test('public metrics are escaped, absent scores stay unknown, and owner rendering does not modify a snapshot',()=>{
 const summary={pageCount:0,insights:{lighthouse:[{device:'mobile',scores:{performance:0},metrics:{},opportunities:[]}],authority:[{domain:'www.example.com',referringDomains:0,domainAuthority:0},{domain:'peer.example',referringDomains:12}],baseline:{totals:{ga4:{sessions:12}}}}};
 const original=JSON.stringify(summary),model=businessModel(summary,[],'example.com');assert.equal(model.google,true);assert.equal(model.peers.length,1);assert.equal(model.self.referringDomains,0);
 const html=businessOverview(summary,[{title:'<script>bad()</script>',detail:'<img src=x>',category:'content',severity:'high',evidence_id:'" onclick="bad()'}],'example.com',{brand:'<script>brand</script>'});
 assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('0/100'));assert.equal(JSON.stringify(summary),original);assert.ok(businessOverview({},[],'example.com').includes('—'));
});
