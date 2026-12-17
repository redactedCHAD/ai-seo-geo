import {test} from 'node:test';
import assert from 'node:assert/strict';
import {operationalAlerts,sendOperationalAlert} from '../backend/operations-health.mjs';

test('owner health flags aged queue, leases, unknown costs, provider failures and webhooks',()=>{
 const clock=Date.parse('2026-12-17T12:00:00Z'),old='2026-12-17T10:00:00Z';
 const alerts=operationalAlerts({jobs:[{status:'queued',created_at:old},{status:'running',lease_until:old}],evidence:[...Array.from({length:3},()=>({source:'moz',status:'failed',started_at:old,cost_actual:0})),{source:'dataforseo',status:'uncertain',started_at:old,cost_estimate:.1,cost_actual:null}],stripeEvents:[{status:'pending',created_at:old}]},clock);
 assert.deepEqual(new Set(alerts.map(x=>x.kind)),new Set(['queued','lease','cost','webhook','provider']));
 assert.equal(alerts.find(x=>x.kind==='provider').count,3);
});
test('owner email contains no customer data and uses a stable daily idempotency key',async()=>{
 let request;
 const transport=async(url,options)=>{request={url,options};return {ok:true,json:async()=>({id:'accepted'})};};
 assert.equal(await sendOperationalAlert({apiKey:'test-only',to:'owner@example.com',day:'2026-12-17',transport}),'accepted');
 assert.equal(request.url,'https://api.resend.com/emails');
 assert.equal(request.options.headers['Idempotency-Key'],'seogeogo-ops-2026-12-17');
 const body=JSON.parse(request.options.body);assert.deepEqual(body.to,['owner@example.com']);assert.ok(!request.options.body.includes('customer.example'));
});
