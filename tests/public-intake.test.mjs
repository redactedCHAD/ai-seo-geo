import test from 'node:test';
import assert from 'node:assert/strict';
import {publicPaidIntake} from '../backend/public-intake.mjs';

test('public paid intake needs an explicit switch and complete live fulfillment gates',()=>{
 const ready={PUBLIC_PAID_INTAKE_ENABLED:'true',HOSTED_RESEARCH_ENABLED:'true',APP_BILLING_ENABLED:'true',LIVE_BILLING_ENABLED:'true',STRIPE_SECRET_KEY:'sk_live_example'};
 assert.equal(publicPaidIntake(ready),true);
 for(const key of Object.keys(ready))assert.equal(publicPaidIntake({...ready,[key]:key==='STRIPE_SECRET_KEY'?'sk_test_example':'false'}),false,key);
 assert.equal(publicPaidIntake({}),false);
});
