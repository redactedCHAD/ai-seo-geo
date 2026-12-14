import {gunzipSync} from 'node:zlib';
import {route,user,json,check} from '../app-runtime.mjs';
export default async req=>route(req,['GET'],async()=>{
 const {client,owner}=await user(req),id=new URL(req.url).searchParams.get('id');if(!/^[a-f0-9-]{36}$/.test(id||''))return json({error:'Invalid report'},400);
 const job=check(await client.from('research_jobs').select('id,status,summary,config,error,created_at').eq('id',id).eq('owner_id',owner.id).maybeSingle());if(!job)return json({error:'Report not found'},404);
 const artifact=check(await client.from('research_job_artifacts').select('object_path').eq('job_id',id).eq('owner_id',owner.id).eq('kind','archive').maybeSingle());
 if(!artifact)return json({job,findings:[],evidence:[],metrics:[]});
 const file=check(await client.storage.from('research-reports').download(artifact.object_path));const archive=JSON.parse(gunzipSync(Buffer.from(await file.arrayBuffer()),{maxOutputLength:64*1024*1024}).toString('utf8'));
 return json({job,findings:archive.findings,evidence:archive.evidence.map(({body,bodyBase64,diagnostic,headers_json,request_json,...metadata})=>metadata),metrics:archive.metrics.slice(0,10000),metricsTotal:archive.metrics.length});
});
export const config={path:'/api/app/report'};
