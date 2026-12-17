// Persist the attempt before an external request is sent. A stopped worker must
// leave an unresolved charge visible to the owner instead of losing the call.
export async function syncEvidence(client, source, job, prefix, upload) {
 const pending=source.status==='pending';
 const objectPath=pending?null:prefix+'responses/'+source.id+'/'+source.sha256+'.json.gz';
 if(!pending)await upload(objectPath,source);
 const row={id:source.id,job_id:job.id,owner_id:job.owner_id,source:source.source,endpoint:source.endpoint,status:source.status,bytes:source.bytes,sha256:source.sha256,truncated:!!source.truncated,started_at:source.started_at,finished_at:source.finished_at,cost_estimate:source.cost_estimate,cost_actual:source.cost_actual,call_id:source.call_id,error:source.error,object_path:objectPath};
 const result=await client.from('research_evidence').upsert(row,{onConflict:'id'});
 if(result.error)throw Error(result.error.message);
 return row;
}
