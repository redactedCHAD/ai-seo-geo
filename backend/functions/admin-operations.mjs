import {route,user,json,check,body} from '../app-runtime.mjs';
import {isAdmin} from '../admin.mjs';
import {operationalAlerts} from '../operations-health.mjs';
const id=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export default async req=>route(req,['GET','POST'],async()=>{
 const {client,owner}=await user(req);
 if(!await isAdmin(client,owner.id))return json({error:'Admin access required.'},403);
 if(req.method==='POST'){
  const data=await body(req,2048),reason=String(data.reason||'').trim();
  if(data.action==='cost_reconciled'){
   const actual=Number(data.actualUsd),callId=String(data.callId||'').trim();
   if(!id.test(data.evidenceId)||!id.test(data.requestKey)||!Number.isFinite(actual)||actual<0||actual>10||callId.length>200||reason.length<20||reason.length>850)return json({error:'Enter a verified charge, evidence ID and a reason of 20–850 characters.'},400);
   try{const saved=check(await client.rpc('research_reconcile_cost',{p_actor:owner.id,p_evidence:data.evidenceId,p_actual:actual,p_call_id:callId,p_reason:reason,p_request:data.requestKey}));return json({saved});}
   catch(error){if(error.message.includes('job_not_terminal'))return json({error:'Wait for the job to finish before reconciling its charge.'},409);if(error.message.includes('not_unresolved'))return json({error:'This charge is already resolved or has no recorded estimate.'},409);throw error;}
  }
  if(data.action!=='support_note'||!id.test(data.jobId)||!id.test(data.requestKey)||reason.length<12||reason.length>1000)return json({error:'Choose a job and enter a reason of 12–1000 characters.'},400);
  const job=check(await client.from('research_jobs').select('id').eq('id',data.jobId).maybeSingle());if(!job)return json({error:'Job not found.'},404);
  const result=await client.from('research_admin_events').insert({actor_id:owner.id,job_id:data.jobId,action:'support_note',reason,request_key:data.requestKey});
  if(result.error&&result.error.code!=='23505')throw result.error;
  return json({saved:true,duplicate:result.error?.code==='23505'});
 }
 const [profiles,jobs,sites,grants,subscriptions,evidence,events,previews,stripeEvents,deletions]=await Promise.all([
  client.from('research_profiles').select('id,display_name,created_at').order('created_at',{ascending:false}).limit(100),
  client.from('research_jobs').select('id,owner_id,site_id,status,error,credit_refunded,billing_exempt,created_at,updated_at,lease_until,summary').order('created_at',{ascending:false}).limit(200),
  client.from('research_sites').select('id,owner_id,domain').limit(500),
  client.from('research_credit_grants').select('owner_id,kind,amount,used,expires_at').order('created_at',{ascending:false}).limit(500),
  client.from('research_subscriptions').select('owner_id,plan,status,trial_end').limit(500),
  client.from('research_evidence').select('id,job_id,source,endpoint,status,cost_estimate,cost_actual,call_id,started_at').order('started_at',{ascending:false}).limit(1000),
  client.from('research_admin_events').select('id,actor_id,job_id,action,reason,created_at').order('created_at',{ascending:false}).limit(100),
  client.from('research_previews').select('job_id,reserved_usd,actual_usd,created_at').order('created_at',{ascending:false}).limit(100),
  client.from('research_stripe_events').select('status,created_at').order('created_at',{ascending:false}).limit(500),
  client.from('research_deletion_requests').select('id,owner_id,status,requested_at,execute_after,started_at,completed_at,attempts,error').order('requested_at',{ascending:false}).limit(100)
 ]);
 const rows=[profiles,jobs,sites,grants,subscriptions,evidence,events,previews,stripeEvents,deletions].map(check);
 return json({asOf:new Date().toISOString(),limits:{profiles:100,jobs:200,sites:500,grants:500,subscriptions:500,evidence:1000,events:100,previews:100,stripeEvents:500},profiles:rows[0],jobs:rows[1],sites:rows[2],grants:rows[3],subscriptions:rows[4],evidence:rows[5],events:rows[6],previews:rows[7],deletions:rows[9],alerts:operationalAlerts({jobs:rows[1],evidence:rows[5],stripeEvents:rows[8],deletions:rows[9]})});
});
export const config={path:'/api/admin/operations'};
