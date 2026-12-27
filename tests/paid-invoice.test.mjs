import test from 'node:test';import assert from 'node:assert/strict';import {earnsPaidCredits} from '../backend/paid-invoice.mjs';
test('only a positive settled invoice for the current active subscription grants paid credits',()=>{
 const good={current:true,eventType:'invoice.paid',subscriptionStatus:'active',invoice:{status:'paid',amount_paid:9900,billing_reason:'subscription_cycle'}};
 assert.equal(earnsPaidCredits(good),true);
 for(const change of [{current:false},{eventType:'invoice.payment_failed'},{subscriptionStatus:'trialing'},{subscriptionStatus:'canceled'},{invoice:{...good.invoice,status:'open'}},{invoice:{...good.invoice,amount_paid:0}},{invoice:{...good.invoice,billing_reason:'subscription_update'}}])assert.equal(earnsPaidCredits({...good,...change}),false);
});
