import {db,check} from '../app-runtime.mjs';import {deliverLifecycle} from '../lifecycle-email.mjs';
export default async()=>{
 if(process.env.LIFECYCLE_EMAIL_ENABLED!=='true')return;
 const client=db(),now=Date.now();const subs=check(await client.from('research_subscriptions').select('owner_id,stripe_subscription_id,trial_end').eq('status','trialing').gt('trial_end',new Date(now).toISOString()).lte('trial_end',new Date(now+3*86400000).toISOString()));
 for(const sub of subs)check(await client.from('research_lifecycle_email').upsert({id:'trial-ending:'+sub.stripe_subscription_id,owner_id:sub.owner_id,kind:'trial_ending'},{onConflict:'id',ignoreDuplicates:true}));
 const receipts=await deliverLifecycle(client,{sandbox:!process.env.STRIPE_SECRET_KEY?.startsWith('sk_live_')});console.log(JSON.stringify({lifecycleEmail:receipts}));
};
export const config={schedule:'*/5 * * * *'};
