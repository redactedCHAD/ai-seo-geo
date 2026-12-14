import {route,json,body,db,check,origin} from '../app-runtime.mjs';import {normalizeUrl} from '../../tool/inputs.mjs';import {previewEnabled,previewToken,digest} from '../preview.mjs';import {createHmac} from 'node:crypto';
export default async req=>route(req,['POST'],async()=>{
 if(!previewEnabled())return json({error:'The friends & family preview is currently closed.'},503);
 const input=await body(req,4096);if(input.company||!/^[a-f0-9-]{36}$/.test(input.requestKey||''))return json({error:'Please use the website report form.'},400);let url;try{url=normalizeUrl(String(input.url||''));}catch(e){return json({error:e.message},400);}
 const owner=process.env.GUEST_PREVIEW_OWNER_ID;if(!owner||!process.env.TREG_TOKEN||!process.env.RESEARCH_DISPATCH_SECRET)return json({error:'Public report collection is not configured yet.'},503);
 const token=previewToken(input.requestKey),ip=req.headers.get('x-nf-client-connection-ip')||'shared-unidentified-client',ipHash=createHmac('sha256',process.env.RESEARCH_DISPATCH_SECRET).update(ip).digest('hex'),config={url,domain:new URL(url).hostname,brand:new URL(url).hostname,autoDiscover:true,guest:true,pipelineVersion:2,maxPages:25,budget:.75,research:['full'],gsc:null,ga4:null,uploads:[],purpose:'friends-family-preview'};
 const client=db(),queued=await client.rpc('research_preview_enqueue',{p_owner:owner,p_url:url,p_config:config,p_request:input.requestKey,p_token:digest(token),p_ip:ipHash,p_reserved:.75});
 if(queued.error)return json({error:queued.error.message.includes('preview_busy')?'Two reports are already collecting. Please try again shortly.':'The temporary preview allowance has been reached. Try tomorrow or sign in to your account.'},429);
 const id=queued.data,record=check(await client.from('research_previews').select('job_id').eq('id',id).single());
 try{await fetch(new URL('/.netlify/functions/research-background',origin()),{method:'POST',headers:{'Content-Type':'application/json','X-Research-Dispatch':process.env.RESEARCH_DISPATCH_SECRET},body:JSON.stringify({jobId:record.job_id}),signal:AbortSignal.timeout(10000)});}catch{/* Scheduled dispatch recovers queued delivery. */}
 return json({url:'/app/report.html?preview='+id+'#access='+token},202);
});
export const config={path:'/api/preview/start'};
