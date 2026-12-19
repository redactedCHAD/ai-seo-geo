import {json,db,stripe,plans,check,subPeriod,iso} from '../app-runtime.mjs';
import {cancellationFields} from '../subscription-state.mjs';
const id=value=>typeof value==='string'?value:value?.id;
export default async req=>{
 if(req.method!=='POST')return json({error:'Method not allowed'},405);
 if(!process.env.STRIPE_RESEARCH_WEBHOOK_SECRET)return json({error:'Research billing webhook is not configured'},503);
 const api=stripe();let event;try{event=api.webhooks.constructEvent(await req.text(),req.headers.get('stripe-signature')||'',process.env.STRIPE_RESEARCH_WEBHOOK_SECRET);}catch{return json({error:'Invalid webhook signature'},400);}
 try{const client=db();const prior=check(await client.from('research_stripe_events').select('status').eq('id',event.id).maybeSingle());if(prior?.status==='processed')return json({received:true});check(await client.from('research_stripe_events').upsert({id:event.id,type:event.type,status:'pending'},{onConflict:'id',ignoreDuplicates:true}));
  const object=event.data.object;let subscriptionId;
  if(event.type==='checkout.session.completed'&&object.metadata?.product==='seogeogo')subscriptionId=id(object.subscription);
  else if(event.type.startsWith('customer.subscription.'))subscriptionId=object.id;
  else if(['invoice.paid','invoice.payment_failed'].includes(event.type))subscriptionId=id(object.subscription||object.parent?.subscription_details?.subscription);
  if(subscriptionId){const sub=await api.subscriptions.retrieve(subscriptionId,{expand:['default_payment_method','customer']});const owner=sub.metadata?.owner_id;const price=sub.items?.data?.[0]?.price?.id;const planKey=Object.keys(plans).find(k=>plans[k].price()===price);
   if(sub.metadata?.product==='seogeogo'&&/^[a-f0-9-]{36}$/.test(owner||'')&&planKey){
    const known=check(await client.from('research_subscriptions').select('stripe_customer_id,stripe_subscription_id').eq('owner_id',owner).maybeSingle());if(known?.stripe_customer_id&&known.stripe_customer_id!==id(sub.customer))throw Error('Billing owner mismatch');
    let current=true;if(known?.stripe_subscription_id&&known.stripe_subscription_id!==sub.id){const previous=await api.subscriptions.retrieve(known.stripe_subscription_id);current=previous.created<sub.created||(previous.created===sub.created&&!['active','trialing'].includes(previous.status));}
    if(current)check(await client.from('research_subscriptions').upsert({owner_id:owner,stripe_customer_id:id(sub.customer),stripe_subscription_id:sub.id,plan:planKey,status:sub.status,trial_end:iso(sub.trial_end),period_end:iso(subPeriod(sub)),...cancellationFields(sub),updated_at:new Date().toISOString()},{onConflict:'owner_id'}));
    const hasCard=!!id(sub.default_payment_method)||!!id(typeof sub.customer==='object'?sub.customer.invoice_settings?.default_payment_method:null);
    if(current&&sub.status==='trialing'&&hasCard&&sub.trial_end>Date.now()/1000)check(await client.rpc('research_trial_grant',{p_owner:owner,p_subscription:sub.id,p_expires:iso(sub.trial_end)}));
    if(event.type==='invoice.paid'&&sub.status==='active'&&object.amount_due>0&&['subscription_create','subscription_cycle'].includes(object.billing_reason)){const end=object.lines?.data?.[0]?.period?.end||subPeriod(sub);if(!end)throw Error('Invoice credit period missing');check(await client.from('research_credit_grants').upsert({owner_id:owner,reference:'invoice:'+object.id,kind:'paid',amount:plans[planKey].credits,expires_at:iso(end)},{onConflict:'reference',ignoreDuplicates:true}));}
   }
  }
  check(await client.from('research_stripe_events').update({status:'processed',error:null,processed_at:new Date().toISOString()}).eq('id',event.id));return json({received:true});
 }catch{return json({error:'Webhook processing failed; delivery will be retried'},500);}
};
export const config={path:'/api/app/stripe-webhook'};
