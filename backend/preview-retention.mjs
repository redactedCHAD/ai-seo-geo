import {check} from './app-runtime.mjs';

const terminal=new Set(['complete','partial','failed','interrupted']);
async function pathsUnder(bucket,prefix){
 const files=[];
 for(let offset=0;;offset+=1000){
  const entries=check(await bucket.list(prefix,{limit:1000,offset}));
  for(const entry of entries){
   if(!entry.name||['.','..'].includes(entry.name)||entry.name.includes('/'))throw Error('Invalid Storage entry');
   const path=prefix+'/'+entry.name;
   if(entry.id==null)files.push(...await pathsUnder(bucket,path));
   else files.push(path);
  }
  if(entries.length<1000)break;
 }
 return files;
}
export async function removeFolder(bucket,prefix){
 const files=await pathsUnder(bucket,prefix);
 for(let i=0;i<files.length;i+=1000)check(await bucket.remove(files.slice(i,i+1000)));
 return files.length;
}
export async function purgeExpiredPreviews(client,{enabled=false,clock=Date.now(),limit=20}={}){
 const cutoff=new Date(clock).toISOString();
 const candidates=check(await client.from('research_previews').select('id,owner_id,job_id,expires_at').lt('expires_at',cutoff).order('expires_at').limit(limit));
 let eligible=0,purged=0,objects=0;
 for(const preview of candidates){
  const job=check(await client.from('research_jobs').select('id,owner_id,origin,status').eq('id',preview.job_id).maybeSingle());
  if(!job||job.origin!=='guest-preview'||job.owner_id!==preview.owner_id||!terminal.has(job.status))continue;
  eligible++;
  if(!enabled)continue;
  objects+=await removeFolder(client.storage.from('research-reports'),preview.owner_id+'/'+preview.job_id);
  objects+=await removeFolder(client.storage.from('research-archive'),'service-errors/'+preview.job_id);
  if(check(await client.rpc('research_purge_expired_preview',{p_preview:preview.id})))purged++;
 }
 return {eligible,purged,objects,enabled};
}
