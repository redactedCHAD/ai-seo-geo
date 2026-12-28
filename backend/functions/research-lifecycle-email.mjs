import {db,check} from '../app-runtime.mjs';import {deliverLifecycle} from '../lifecycle-email.mjs';
import {operationalAlerts,sendOperationalAlert} from '../operations-health.mjs';
export default async()=>{
 if(process.env.LIFECYCLE_EMAIL_ENABLED!=='true')return;
 const client=db(),now=Date.now();const subs=check(await client.from('research_subscriptions').select('owner_id,stripe_subscription_id,trial_end').eq('status','trialing').gt('trial_end',new Date(now).toISOString()).lte('trial_end',new Date(now+3*86400000).toISOString()));
 for(const sub of subs)check(await client.from('research_lifecycle_email').upsert({id:'trial-ending:'+sub.stripe_subscription_id,owner_id:sub.owner_id,kind:'trial_ending'},{onConflict:'id',ignoreDuplicates:true}));
 let receipts=[];let deliveryError;
 try{receipts=await deliverLifecycle(client,{sandbox:!process.env.STRIPE_SECRET_KEY?.startsWith('sk_live_')});}catch(e){deliveryError=e;}
 const pending=check(await client.from('research_lifecycle_email').select('status,attempts,created_at,lease_until').in('status',['pending','sending']).limit(500));
 if(deliveryError||operationalAlerts({lifecycleEmails:pending}).length)await sendOperationalAlert({apiKey:process.env.RESEND_API_KEY,to:process.env.OPS_ALERT_EMAIL||'dyorapperal@gmail.com',day:'lifecycle-'+new Date().toISOString().slice(0,10)});
 console.log(JSON.stringify({lifecycleEmail:receipts}));if(deliveryError)throw deliveryError;
};
export const config={schedule:'*/5 * * * *'};
