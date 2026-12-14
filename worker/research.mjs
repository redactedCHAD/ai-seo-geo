import {putMetrics} from '../tool/cloud-metrics.mjs';
import {mkdtemp,mkdir} from 'node:fs/promises';
import path from 'node:path';import os from 'node:os';import {gzipSync} from 'node:zlib';
import {Store,hash} from '../tool/store.mjs';import {runAudit} from '../tool/pipeline.mjs';import {renderArtifacts} from '../tool/reports.mjs';
import {parseUpload} from '../tool/inputs.mjs';
const check=r=>{if(r.error)throw Error(r.error.message);return r.data;};
export async function executeResearch(client,jobId=null,{pipeline=runAudit}={}){
 const job=check(await client.rpc('research_claim',{p_job:jobId}))[0];if(!job)return {claimed:false};
 const base=process.env.RESEARCH_WORKER_DATA_DIR||path.join(os.tmpdir(),'seogeogo-research');await mkdir(base,{recursive:true});
 const directory=await mkdtemp(path.join(base,job.id+'-')),store=new Store(directory);store.create(job.config,'hosted',job.id);
 const prefix=`${job.owner_id}/${job.id}/${job.lease_token}/`,bucket=client.storage.from('research-reports');let stopped=false,previous=null,previousHash=null,heartbeat;
 const heartbeatError=()=>{throw Error('Worker lease or durable checkpoint could not be verified. Collection stopped.');};
 const upload=async(objectPath,body,mime)=>{const r=await bucket.upload(objectPath,body,{contentType:mime,upsert:false});if(r.error&&!/already exists|duplicate/i.test(r.error.message))throw Error(r.error.message);return {object_path:objectPath,bytes:body.length,sha256:hash(body)};};
 const touch=async(objectPath,digest)=>{if(!check(await client.rpc('research_checkpoint',{p_job:job.id,p_token:job.lease_token,p_path:objectPath,p_hash:digest})))heartbeatError();};
 store.flush=async()=>{
  if(stopped)heartbeatError();const raw=Buffer.from(JSON.stringify(store.bundle(job.id))),digest=hash(raw),objectPath=prefix+'checkpoints/'+digest+'.json.gz';
  await upload(objectPath,gzipSync(raw),'application/gzip');await touch(objectPath,digest);
  if(previous&&previous!==objectPath)await bucket.remove([previous]);previous=objectPath;previousHash=digest;
 };
 try{
  await store.flush();heartbeat=setInterval(()=>{touch(previous,previousHash).catch(()=>{stopped=true;});},30000);heartbeat.unref?.();
  // Cloud job configs never inherit the operator's connected Google properties.
  if(job.config.gsc||job.config.ga4)throw Error('Customer-scoped Google OAuth is required for hosted connection reads.');
  for(const id of job.config.uploads||[]){
   const file=check(await client.from('research_uploads').select('*').eq('id',id).eq('owner_id',job.owner_id).eq('status','ready').single());
   const blob=check(await bucket.download(file.object_path)),bytes=Buffer.from(await blob.arrayBuffer());if(bytes.length!==file.bytes||hash(bytes)!==file.sha256)throw Error('Original upload integrity check failed');
   const parsed=parseUpload(new TextDecoder('utf-8',{fatal:true}).decode(bytes),file.kind);store.upload(job.id,file.kind,file.filename,bytes,parsed.rows,parsed.metadata);
  }
  await store.flush();
  const plan=job.config.plan||{calls:[],totalExpected:0,totalReserved:0,createdAt:new Date().toISOString()};
  if(process.env.NETLIFY&&plan.calls.length&&!process.env.TREG_TOKEN)throw Error('A server-side Treg credential is required for hosted provider research.');
  await pipeline(store,job.id,plan);if(stopped)heartbeatError();
  let run=store.run(job.id);if(!['complete','partial','failed'].includes(run.status))throw Error('Research did not reach a terminal state');
  if(!run.summary?.pageCount&&run.status!=='failed'){store.update(job.id,'failed',run.summary,'No usable HTML pages were collected. The report credit was returned.');await renderArtifacts(store,job.id);run=store.run(job.id);}
  await store.flush();const artifacts=[];
  for(const [kind,extension,mime]of [['report','html','text/html; charset=utf-8'],['markdown','md','text/markdown; charset=utf-8']]){const file=store.latestArtifact(job.id,kind);if(!file)throw Error('Report artifact missing');artifacts.push({kind,...await upload(prefix+kind+'.'+extension,Buffer.from(file.body),mime)});}
  const packed=gzipSync(Buffer.from(JSON.stringify(store.bundle(job.id))));artifacts.push({kind:'archive',...await upload(prefix+'archive.json.gz',packed,'application/gzip')});
  await putMetrics(client,store.bundle(job.id).metrics,{owner:job.owner_id,purpose:job.config.purpose||'research'});
  const committed=check(await client.rpc('research_finish',{p_job:job.id,p_token:job.lease_token,p_status:run.status,p_summary:run.summary,p_error:run.error,p_artifacts:artifacts}));if(!committed)heartbeatError();
  return {claimed:true,id:job.id,status:run.status,artifacts:artifacts.length};
 }catch(e){
  // Leave the claim and its latest private checkpoint for the stalled-job reconciler.
  // Retrying a delivery cannot claim this running job or repeat a billed request.
  store.event(job.id,'worker_stopped',{error:e.message});try{await store.flush();}catch{}
  throw Error('Research worker stopped; the private checkpoint and local workspace are retained.');
 }finally{clearInterval(heartbeat);store.close();}
}
