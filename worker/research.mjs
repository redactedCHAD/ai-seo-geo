import {runFullAudit} from '../tool/full-pipeline.mjs';
import {runAutoAudit} from '../tool/auto-audit.mjs';
import {externalUser} from '../tool/treg-http.mjs';
import {putMetrics} from '../tool/cloud-metrics.mjs';
import {mkdtemp,mkdir} from 'node:fs/promises';
import path from 'node:path';import os from 'node:os';import {gzipSync} from 'node:zlib';
import {Store,hash} from '../tool/store.mjs';import {runAudit} from '../tool/pipeline.mjs';import {renderArtifacts} from '../tool/reports.mjs';
import {parseUpload} from '../tool/inputs.mjs';
const check=r=>{if(r.error)throw Error(r.error.message);return r.data;};
export async function executeResearch(client,jobId=null,{pipeline}={}){
 const job=check(await client.rpc('research_claim',{p_job:jobId}))[0];if(!job)return {claimed:false};
 return executeClaimedResearch(client,job,{pipeline});
}
export async function executeClaimedResearch(client,job,{pipeline}={}){
 if(job.status!=='running'||!job.lease_token||Date.parse(job.lease_until)<=Date.now())throw Error('A current fenced research claim is required.');
 const base=process.env.RESEARCH_WORKER_DATA_DIR||path.join(os.tmpdir(),'seogeogo-research');await mkdir(base,{recursive:true});
 const directory=await mkdtemp(path.join(base,job.id+'-')),store=new Store(directory);store.create(job.config,'hosted',job.id);store.context={owner:job.owner_id,endUser:externalUser(job.owner_id),admin:job.billing_exempt===true,creditExempt:!job.credit_grant_id};store.deadline=Date.now()+12*60000;
 const prefix=`${job.owner_id}/${job.id}/${job.lease_token}/`,bucket=client.storage.from('research-reports');let stopped=false,previous=null,previousHash=null,heartbeat;
 const heartbeatError=()=>{throw Error('Worker lease or durable checkpoint could not be verified. Collection stopped.');};
 const upload=async(objectPath,body,mime)=>{const r=await bucket.upload(objectPath,body,{contentType:mime,upsert:false});if(r.error&&!/already exists|duplicate/i.test(r.error.message))throw Error(r.error.message);return {object_path:objectPath,bytes:body.length,sha256:hash(body)};};
 const touch=async(objectPath,digest)=>{if(!check(await client.rpc('research_checkpoint_v2',{p_job:job.id,p_token:job.lease_token,p_path:objectPath,p_hash:digest,p_progress:store.progress||{phase:'preparing',done:0,total:job.config.plan?.calls?.length||0}})))heartbeatError();};
 const indexed=new Map();let saving=Promise.resolve();store.flush=()=>{const task=saving.then(async()=>{
  if(stopped)heartbeatError();for(const source of store.evidence(job.id,true)){if(source.status==='pending'||indexed.get(source.id)===source.status+source.sha256)continue;const objectPath=prefix+'responses/'+source.id+'/'+source.sha256+'.json.gz';await upload(objectPath,gzipSync(Buffer.from(JSON.stringify(source))),'application/gzip');check(await client.from('research_evidence').upsert({id:source.id,job_id:job.id,owner_id:job.owner_id,source:source.source,endpoint:source.endpoint,status:source.status,bytes:source.bytes,sha256:source.sha256,truncated:!!source.truncated,started_at:source.started_at,finished_at:source.finished_at,cost_estimate:source.cost_estimate,cost_actual:source.cost_actual,call_id:source.call_id,error:source.error,object_path:objectPath},{onConflict:'id'}));indexed.set(source.id,source.status+source.sha256);}
  const raw=Buffer.from(JSON.stringify(store.bundle(job.id))),digest=hash(raw),objectPath=prefix+'checkpoints/'+digest+'.json.gz';
  await upload(objectPath,gzipSync(raw),'application/gzip');await touch(objectPath,digest);
  if(previous&&previous!==objectPath)await bucket.remove([previous]);previous=objectPath;previousHash=digest;
 });saving=task.catch(()=>{});return task;};
 store.configure=async config=>{if(!check(await client.rpc('research_configure',{p_job:job.id,p_token:job.lease_token,p_config:config})))heartbeatError();store.db.prepare('UPDATE runs SET config=? WHERE id=?').run(JSON.stringify(config),job.id);};
 store.retainPrivate=async(id,data)=>{check(await client.storage.from('research-archive').upload('service-errors/'+job.id+'/'+id+'.json.gz',gzipSync(Buffer.from(JSON.stringify(data))),{contentType:'application/gzip',upsert:false}));};
 try{
  await store.flush();heartbeat=setInterval(()=>{client.rpc('research_heartbeat',{p_job:job.id,p_token:job.lease_token}).then(r=>{if(r.error||!r.data)stopped=true;}).catch(()=>{stopped=true;});},30000);heartbeat.unref?.();
  // Cloud job configs never inherit the operator's connected Google properties.
  if((job.config.gsc||job.config.ga4)&&job.config.pipelineVersion!==2)throw Error('Customer-scoped Google OAuth is required for hosted connection reads.');
  for(const id of job.config.uploads||[]){
   const file=check(await client.from('research_uploads').select('*').eq('id',id).eq('owner_id',job.owner_id).eq('status','ready').single());
   const blob=check(await bucket.download(file.object_path)),bytes=Buffer.from(await blob.arrayBuffer());if(bytes.length!==file.bytes||hash(bytes)!==file.sha256)throw Error('Original upload integrity check failed');
   const parsed=parseUpload(new TextDecoder('utf-8',{fatal:true}).decode(bytes),file.kind);store.upload(job.id,file.kind,file.filename,bytes,parsed.rows,parsed.metadata);
  }
  await store.flush();
  const plan=job.config.plan||{calls:[],totalExpected:0,totalReserved:0,createdAt:new Date().toISOString()};
  if(process.env.NETLIFY&&plan.calls.length&&!process.env.TREG_TOKEN)throw Error('A server-side Treg credential is required for hosted provider research.');
  await (pipeline||(job.config.autoDiscover?runAutoAudit:job.config.pipelineVersion===2?runFullAudit:runAudit))(store,job.id,plan);if(stopped)heartbeatError();
  let run=store.run(job.id);if(!['complete','partial','failed'].includes(run.status))throw Error('Research did not reach a terminal state');
  if(!run.summary?.pageCount&&run.status!=='failed'){store.update(job.id,'failed',run.summary,'No usable HTML pages were collected. The report credit was returned.');await renderArtifacts(store,job.id);run=store.run(job.id);}
  await store.flush();const artifacts=[];
  for(const [kind,extension,mime]of [['report','html','text/html; charset=utf-8'],['markdown','md','text/markdown; charset=utf-8']]){const file=store.latestArtifact(job.id,kind);if(!file)throw Error('Report artifact missing');artifacts.push({kind,...await upload(prefix+kind+'.'+extension,Buffer.from(file.body),mime)});}
  const packed=gzipSync(Buffer.from(JSON.stringify(store.bundle(job.id))));artifacts.push({kind:'archive',...await upload(prefix+'archive.json.gz',packed,'application/gzip')});
  await putMetrics(client,store.bundle(job.id).metrics,{owner:job.owner_id,purpose:job.config.purpose||'research'});
  const committed=check(await client.rpc('research_finish',{p_job:job.id,p_token:job.lease_token,p_status:run.status,p_summary:{...run.summary,providerResults:(run.summary?.providerResults||[]).map(({data,...metadata})=>metadata),findings:store.findings(job.id),metricCount:store.bundle(job.id).metrics.length,pages:(run.summary?.pages||[]).map(p=>({...p,links:(p.links||[]).slice(0,100),linkCount:p.links?.length||0}))},p_error:run.error,p_artifacts:artifacts}));if(!committed)heartbeatError();
  return {claimed:true,id:job.id,status:run.status,artifacts:artifacts.length};
 }catch(e){
  // Leave the claim and its latest private checkpoint for the stalled-job reconciler.
  // Retrying a delivery cannot claim this running job or repeat a billed request.
  store.event(job.id,'worker_stopped',{error:e.message});try{await store.flush();}catch{}
  throw Error('Research worker stopped; the private checkpoint and local workspace are retained.');
 }finally{clearInterval(heartbeat);store.close();}
}
