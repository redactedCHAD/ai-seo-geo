import {test} from 'node:test';
import assert from 'node:assert/strict';
import {syncEvidence} from '../worker/evidence-sync.mjs';

test('an external call remains reconcilable if its worker stops before a response',async()=>{
 const saved=[],uploaded=[];
 const client={from:table=>{assert.equal(table,'research_evidence');return {upsert:async row=>{saved.push({...row});return {error:null};}};}};
 const job={id:'job-1',owner_id:'owner-1'},source={id:'call-1',source:'moz',endpoint:'moz.web.url.metrics',status:'pending',started_at:'2026-12-17T00:00:00Z',finished_at:null,cost_estimate:.08,cost_actual:null,call_id:null,sha256:null,bytes:null};
 const upload=async(path)=>uploaded.push(path);
 await syncEvidence(client,source,job,'owner-1/job-1/lease/',upload);
 assert.equal(uploaded.length,0);
 assert.equal(saved[0].status,'pending');
 assert.equal(saved[0].cost_estimate,.08);
 assert.equal(saved[0].cost_actual,null);
 assert.equal(saved[0].object_path,null);
 source.status='complete';source.sha256='digest';source.bytes=30;source.cost_actual=.06;source.call_id='provider-call-1';
 await syncEvidence(client,source,job,'owner-1/job-1/lease/',upload);
 assert.equal(uploaded.length,1);
 assert.equal(saved[1].id,saved[0].id);
 assert.equal(saved[1].cost_actual,.06);
 assert.equal(saved[1].call_id,'provider-call-1');
 assert.match(saved[1].object_path,/responses\/call-1\/digest\.json\.gz$/);
});
