import {route,user,json,body,check} from '../app-runtime.mjs';
import {normalizeUrl} from '../../tool/inputs.mjs';
export default async req=>route(req,['POST'],async()=>{const {client,owner}=await user(req);
 // Public collection stays gated until the durable worker and customer-scoped sources pass release checks.
 if(process.env.HOSTED_RESEARCH_ENABLED!=='true')return json({error:'Hosted research is not enabled yet. Your report credits have not been used.'},503);
 const input=await body(req);if(!/^[a-f0-9-]{36}$/.test(input.requestKey||''))return json({error:'A valid idempotency key is required.'},400);
 if(input.gsc||input.ga4)return json({error:'Customer Google OAuth is not configured for hosted jobs yet.'},400);
 const uploadIds=input.uploads||[];if(!Array.isArray(uploadIds)||uploadIds.length>2||uploadIds.some(id=>!/^[a-f0-9-]{36}$/.test(id)))return json({error:'Choose at most one CSV per Google source.'},400);
 if(uploadIds.length){const records=check(await client.from('research_uploads').select('id,kind').eq('owner_id',owner.id).eq('status','ready').in('id',uploadIds));if(records.length!==uploadIds.length||new Set(records.map(r=>r.kind)).size!==records.length)return json({error:'A selected CSV is unavailable or duplicates the other source.'},400);}
 const url=normalizeUrl(String(input.url||''));const config={url,maxPages:25,research:[],gsc:null,ga4:null,uploads:uploadIds,pipelineVersion:1};
 const job=check(await client.rpc('research_enqueue',{p_owner:owner.id,p_url:url,p_domain:new URL(url).hostname,p_config:config,p_request:input.requestKey}));
 if(process.env.RESEARCH_WORKER_ENABLED==='true'&&process.env.RESEARCH_DISPATCH_SECRET){
  const dispatched=await fetch(new URL('/.netlify/functions/research-background',process.env.APP_ORIGIN),{method:'POST',headers:{'Content-Type':'application/json','X-Research-Dispatch':process.env.RESEARCH_DISPATCH_SECRET},body:JSON.stringify({jobId:job}),signal:AbortSignal.timeout(10000)});
  if(!dispatched.ok)return json({id:job,status:'queued',notice:'The worker dispatch was delayed. Your job remains tracked; a stalled request returns its credit.'},202);
 }
 return json({id:job,status:'queued'},202);
});
export const config={path:'/api/app/job'};
