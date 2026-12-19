import {test} from 'node:test';import assert from 'node:assert/strict';
import {cancellationFields} from '../backend/subscription-state.mjs';
import {billingTiming} from '../app-ui/billing-status.mjs';
test('scheduled Stripe cancellation remains visible when period-end flag is false',()=>{
 const source={cancel_at:1798307711,cancel_at_period_end:false};const stored=cancellationFields(source);assert.equal(stored.cancel_at,'2026-12-26T17:55:11.000Z');
 assert.equal(billingTiming({...stored,status:'trialing',trial_end:'later'},x=>x),'Access ends 2026-12-26T17:55:11.000Z');
});
test('renewal, trial end and older period-end cancellations remain distinct',()=>{
 assert.equal(billingTiming({period_end:'end',cancel_at_period_end:true},x=>x),'Access ends end');
 assert.equal(billingTiming({period_end:'end'},x=>x),'Renews end');
 assert.equal(billingTiming({trial_end:'trial',status:'trialing'},x=>x),'Trial ends trial');
 assert.equal(cancellationFields({cancel_at:null}).cancel_at,null);
});
