import {gunzipSync} from 'node:zlib';import {check} from './app-runtime.mjs';
const missing=message=>Object.assign(Error(message),{status:404});
export async function readReport(client,owner,id){
 const row=check(await client.from('research_jobs').select('id,status,summary,config,error,created_at').eq('id',id).eq('owner_id',owner).maybeSingle());if(!row)throw missing('Report not found.');
 const job={...row,config:{url:row.config.url,brand:row.config.brand,pipelineVersion:row.config.pipelineVersion}};
 if(job.summary?.version===2){const evidence=check(await client.from('research_evidence').select('id,source,endpoint,status,sha256,bytes,truncated,started_at,finished_at,cost_estimate,cost_actual,call_id,error').eq('job_id',id).eq('owner_id',owner).order('started_at'));return {job,findings:job.summary.findings||[],evidence,metrics:[],metricsTotal:job.summary.metricCount||0};}
 const artifact=check(await client.from('research_job_artifacts').select('object_path').eq('job_id',id).eq('owner_id',owner).eq('kind','archive').maybeSingle());if(!artifact)return {job,findings:[],evidence:[],metrics:[]};
 const file=check(await client.storage.from('research-reports').download(artifact.object_path)),archive=JSON.parse(gunzipSync(Buffer.from(await file.arrayBuffer()),{maxOutputLength:64*1024*1024}).toString('utf8'));
 return {job,findings:archive.findings,evidence:archive.evidence.map(({body,bodyBase64,diagnostic,headers_json,request_json,...metadata})=>metadata),metrics:archive.metrics.slice(0,10000),metricsTotal:archive.metrics.length};
}
export async function readEvidence(client,owner,job,id){
 const row=check(await client.from('research_evidence').select('*').eq('id',id).eq('job_id',job).eq('owner_id',owner).maybeSingle());if(!row)throw missing('Evidence not found.');if(!row.object_path)throw Object.assign(Error('This response is still collecting.'),{status:409});
 const file=check(await client.storage.from('research-reports').download(row.object_path)),stored=JSON.parse(gunzipSync(Buffer.from(await file.arrayBuffer()),{maxOutputLength:32*1024*1024}).toString('utf8'));
 return {source:row.source,endpoint:row.endpoint,status:row.status,sha256:row.sha256,request:stored.request,headers:stored.headers_json?JSON.parse(stored.headers_json):{},body:(stored.body||'').slice(0,150000),displayTruncated:(stored.body||'').length>150000,note:'Full original response bytes are retained in the evidence archive.'};
}
export async function signDownload(client,owner,job,kind){
 if(!['report','markdown','archive'].includes(kind))throw Object.assign(Error('Invalid export.'),{status:400});
 const artifact=check(await client.from('research_job_artifacts').select('object_path').eq('owner_id',owner).eq('job_id',job).eq('kind',kind).maybeSingle());if(!artifact)throw missing('Report not found.');const result=check(await client.storage.from('research-reports').createSignedUrl(artifact.object_path,60,{download:kind==='report'?false:'seogeogo-'+job+(kind==='markdown'?'.md':'.json.gz')}));return {url:result.signedUrl,expiresIn:60};
}
