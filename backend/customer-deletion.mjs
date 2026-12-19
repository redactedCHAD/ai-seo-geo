import {check} from './app-runtime.mjs';
import {removeFolder} from './preview-retention.mjs';
export async function processDataDeletions(client,{enabled=false,limit=10,requestId=null}={}){
 let selection=client.from('research_deletion_requests').select('id').in('status',['queued','failed']).lte('execute_after',new Date().toISOString()).lt('attempts',3).order('requested_at').limit(limit);
 if(requestId){if(!/^[a-f0-9-]{36}$/.test(requestId))throw Error('Invalid deletion request');selection=selection.eq('id',requestId);}
 const rows=check(await selection);
 const result={eligible:rows.length,deleted:0,failed:0,enabled};if(!enabled)return result;
 for(const row of rows){
  const [item]=check(await client.rpc('research_claim_deletion',{p_id:row.id}));if(!item)continue;
  try{
   if(!/^[0-9a-f-]{36}$/i.test(item.owner_id))throw Error('Invalid deletion scope');
   const jobs=check(await client.from('research_jobs').select('id').eq('owner_id',item.owner_id));
   await removeFolder(client.storage.from('research-reports'),item.owner_id);
   await removeFolder(client.storage.from('intel-outputs'),item.owner_id);
   for(const job of jobs)await removeFolder(client.storage.from('research-archive'),'service-errors/'+job.id);
   if(!check(await client.rpc('research_finish_deletion',{p_id:item.id,p_token:item.lease_token})))throw Error('Deletion fence changed');
   result.deleted++;
  }catch{
   check(await client.from('research_deletion_requests').update({status:'failed',error:'Storage or database deletion failed. Retained records allow a scoped retry.'}).eq('id',item.id).eq('lease_token',item.lease_token).eq('status','running'));result.failed++;
  }
 }
 return result;
}
