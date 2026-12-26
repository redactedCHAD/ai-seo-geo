import {isAdmin} from '../admin.mjs';
import {route,user,json,body,check} from '../app-runtime.mjs';import {researchAccess} from '../family-trial.mjs';
export default async req=>route(req,['POST'],async()=>{
 const {client,owner}=await user(req);const admin=await isAdmin(client,owner.id);if(!await researchAccess(client,owner,admin))return json({error:'Full audit testing is currently limited to invited accounts.'},403);
 if(process.env.HOSTED_RESEARCH_ENABLED!=='true')return json({error:'Hosted research is not enabled. Your credit has not been used.'},503);
 const input=await body(req);if(!/^[a-f0-9-]{36}$/.test(input.requestKey||'')||!/^[a-f0-9-]{36}$/.test(input.planId||'')||input.acceptResearch!==true)return json({error:'Review a research plan and explicitly start it.'},400);
 const plan=check(await client.from('research_plans').select('config,quote,expires_at').eq('owner_id',owner.id).eq('id',input.planId).maybeSingle());if(!plan)return json({error:'Research plan not found.'},404);
 const existing=check(await client.from('research_jobs').select('id,status').eq('owner_id',owner.id).eq('request_key',input.requestKey).maybeSingle());if(existing)return json(existing,202);
 if(Date.parse(plan.expires_at)<Date.now())return json({error:'This research plan expired. Review a fresh plan; your report credit has not been used.'},409);
 const config={...plan.config,plan:plan.quote,acceptedAt:new Date().toISOString(),planId:input.planId};
 const queued=await client.rpc('research_enqueue',{p_owner:owner.id,p_url:config.url,p_domain:new URL(config.url).hostname,p_config:config,p_request:input.requestKey});
 if(queued.error){const code=queued.error.message;return json({error:code.includes('no_credits')?'No report credits remain in this billing period.':code.includes('subscription_required')?'Activate your trial before collecting a report.':code.includes('ff_budget_limit')?'The friends-and-family research budget is paused. Contact the owner.':code.includes('ff_retry_limit')?'Today’s trial retry allowance is used. Contact the owner before trying again.':code.includes('concurrency_limit')?'Two reports are already collecting. Let one finish first.':'The audit could not be queued. Your credit was not consumed.'},409);}
 const job=queued.data;
 if(process.env.RESEARCH_WORKER_ENABLED==='true'&&process.env.RESEARCH_DISPATCH_SECRET){try{await fetch(new URL('/.netlify/functions/research-background',process.env.APP_ORIGIN),{method:'POST',headers:{'Content-Type':'application/json','X-Research-Dispatch':process.env.RESEARCH_DISPATCH_SECRET},body:JSON.stringify({jobId:job}),signal:AbortSignal.timeout(10000)});}catch{/* Scheduled dispatch will retry queued delivery, not provider calls. */}}
 return json({id:job,status:'queued'},202);
});
export const config={path:'/api/app/job'};
