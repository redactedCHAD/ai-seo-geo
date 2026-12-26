import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collectionReceipt,receiptContent} from '../tool/collection-receipt.mjs';

test('receipt separates provider identities, calls, normalized observations and retained records',()=>{
 const r={job:{id:'one',status:'partial',summary:{pageCount:3,insights:{coverage:[{key:'moz-a',source:'moz',status:'complete'},{key:'moz-b',source:'moz',status:'failed',error:'Upstream unavailable',evidenceId:'bad'},{key:'router',source:'treg',status:'complete'}],answers:[{engine:'ChatGPT',status:'complete'},{engine:'ChatGPT',status:'partial'}]}}},metricsTotal:17,evidence:[{id:'page',source:'website'},{id:'catalog',source:'catalog'},{id:'bad',cost_estimate:.1,cost_actual:null},{id:'bad',cost_estimate:.1,cost_actual:null}]};
 const before=JSON.stringify(r),m=collectionReceipt(r);assert.equal(m.observations,17);assert.equal(m.records,3);assert.equal(m.planned,3);assert.equal(m.successful,2);assert.equal(m.failed,1);assert.equal(m.providers.length,1);assert.equal(m.providers[0].calls,2);assert.equal(m.routed,1);assert.equal(m.unsettled,1);assert.equal(m.engines[0].returned,1);assert.equal(m.engines[0].total,2);assert.equal(JSON.stringify(r),before);
 const html=receiptContent(r);assert.ok(html.includes('coverage note'));assert.ok(html.includes('Normalized data points'));assert.ok(html.includes('recorded coverage'));assert.ok(html.includes('Inspect call'));assert.ok(html.includes('Usage settlement remains unresolved'));
});
test('older public fragments never become invented API-call totals or zero data points',()=>{
 const saved={sampleEvidence:{},metricsTotal:0,evidence:[{id:'fragment'}],job:{status:'complete',summary:{pageCount:0,insights:{coverage:[{label:'Published group',status:'complete',evidenceId:'fragment'}]}}}};
 const m=collectionReceipt(saved);assert.equal(m.observations,null);assert.equal(m.planned,null);assert.equal(m.successful,null);assert.equal(m.failed,null);assert.equal(m.pages,0);assert.equal(m.records,1);assert.ok(receiptContent(saved).includes('Published evidence groups'));
 assert.equal(collectionReceipt({metricsTotal:0,evidence:[]}).observations,0);assert.equal(collectionReceipt({}).observations,null);assert.equal(collectionReceipt({}).records,null);
});
test('uncollected work and untrusted labels remain disclosed without success inflation or executable markup',()=>{
 const r={job:{status:'partial',summary:{coverageAudit:{planned:3,missing:[{key:'absent',source:'serper',status:'missing',label:'Uncollected'}]},insights:{coverage:[{key:'ok',source:'cloro',status:'complete'},{key:'error',source:'dataforseo',status:'failed',label:'<script>bad()</script>',error:'<img src=x onerror=bad()>',evidenceId:'" onclick="bad()'}]}}},evidence:[]};
 const m=collectionReceipt(r);assert.equal(m.planned,3);assert.equal(m.successful,1);assert.equal(m.failed,1);assert.equal(m.uncollected,1);assert.equal(m.issues.length,2);
 const html=receiptContent(r);assert.ok(!html.includes('<script>'));assert.ok(!html.includes('<img src=x'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('not collected'));
});
