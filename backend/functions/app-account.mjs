import {isAdmin} from '../admin.mjs';
import {betaTester} from '../beta.mjs';
import {publicPaidIntake} from '../public-intake.mjs';
import {familyTrial} from '../family-trial.mjs';
import {route,user,json,check,body} from '../app-runtime.mjs';
export default async req=>route(req,['GET','POST'],async()=>{const {client,owner}=await user(req);
 if(req.method==='POST'){const input=await body(req);const name=String(input.displayName||'').trim();if(name.length>120)return json({error:'Name must be under 120 characters.'},400);check(await client.from('research_profiles').update({display_name:name}).eq('id',owner.id));return json({saved:true});}
 const admin=await isAdmin(client,owner.id);const [profile,subscription,grants,jobs,sites]=await Promise.all([client.from('research_profiles').select('id,display_name,trial_started_at,created_at').eq('id',owner.id).single(),client.from('research_subscriptions').select('plan,status,trial_end,period_end,cancel_at_period_end,cancel_at').eq('owner_id',owner.id).maybeSingle(),client.from('research_credit_grants').select('id,kind,amount,used,expires_at').eq('owner_id',owner.id).gt('expires_at',new Date().toISOString()),client.from('research_jobs').select('id,site_id,status,error,credit_refunded,report_version:summary->>version,created_at,updated_at').eq('owner_id',owner.id).order('created_at',{ascending:false}).limit(100),client.from('research_sites').select('id,url,domain,label,created_at').eq('owner_id',owner.id).order('created_at',{ascending:false})]);
 const family=await familyTrial(client,owner.id),publicAccess=publicPaidIntake();return json({isAdmin:admin,canTest:admin||publicAccess||betaTester(owner.email)||!!family?.active,canCheckout:admin||publicAccess||betaTester(owner.email),familyTrial:family,user:{id:owner.id,email:owner.email},profile:check(profile),subscription:check(subscription),credits:check(grants),jobs:check(jobs),sites:check(sites)});
});
export const config={path:'/api/app/account'};
