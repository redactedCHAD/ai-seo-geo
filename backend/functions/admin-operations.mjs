import {route,user,json,check,body} from '../app-runtime.mjs';
import {isAdmin} from '../admin.mjs';
const id=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export default async req=>route(req,['GET','POST'],async()=>{
 const {client,owner}=await user(req);
 if(!await isAdmin(client,owner.id))return json({error:'Admin access required.'},403);
 if(req.method==='POST'){
  const data=await body(req,2048),reason=String(data.reason||'').trim();
  if(data.action!=='support_note'||!id.test(data.jobId)||!id.test(data.requestKey)||reason.length<12||reason.length>1000)return json({error:'Choose a job and enter a reason of 12–1000 characters.'},400);
  const job=check(await client.from('research_jobs').select('id').eq('id',data.jobId).maybeSingle());if(!job)return json({error:'Job not found.'},404);
  const result=await client.from('research_admin_events').insert({actor_id:owner.id,job_id:data.jobId,action:'support_note',reason,request_key:data.requestKey});
  if(result.error&&result.error.code!=='23505')throw result.error;
  return json({saved:true,duplicate:result.error?.code==='23505'});
 }
 const [profiles,jobs,sites,grants,subscriptions,evidence,events,previews]=await Promise.all([
  client.from('research_profiles').select('id,display_name,created_at').order('created_at',{ascending:false}).limit(100),
  client.from('research_jobs').select('id,owner_id,site_id,status,error,credit_refunded,billing_exempt,created_at,updated_at,lease_until,summary').order('created_at',{ascending:false}).limit(200),
  client.from('research_sites').select('id,owner_id,domain').limit(500),
  client.from('research_credit_grants').select('owner_id,kind,amount,used,expires_at').order('created_at',{ascending:false}).limit(500),
  client.from('research_subscriptions').select('owner_id,plan,status,trial_end').limit(500),
  client.from('research_evidence').select('job_id,source,status,cost_estimate,cost_actual,call_id,started_at').order('started_at',{ascending:false}).limit(1000),
  client.from('research_admin_events').select('id,actor_id,job_id,action,reason,created_at').order('created_at',{ascending:false}).limit(100),
  client.from('research_previews').select('job_id,reserved_usd,actual_usd,created_at').order('created_at',{ascending:false}).limit(100)
 ]);
 const rows=[profiles,jobs,sites,grants,subscriptions,evidence,events,previews].map(check);
 return json({asOf:new Date().toISOString(),limits:{profiles:100,jobs:200,sites:500,grants:500,subscriptions:500,evidence:1000,events:100,previews:100},profiles:rows[0],jobs:rows[1],sites:rows[2],grants:rows[3],subscriptions:rows[4],evidence:rows[5],events:rows[6],previews:rows[7]});
});
export const config={path:'/api/admin/operations'};
