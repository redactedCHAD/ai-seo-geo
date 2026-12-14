export async function putMetrics(client,rows,{owner=null,purpose='research'}={}){
 for(let i=0;i<rows.length;i+=500){const batch=rows.slice(i,i+500).map(r=>({id:r.id,run_id:r.run_id,evidence_id:r.evidence_id,...(owner?{owner_id:owner}:{}),purpose,source:r.source,subject:r.subject,name:r.name,value:r.value,unit:r.unit,dimensions:typeof r.dimensions==='string'?JSON.parse(r.dimensions):r.dimensions,observed_at:r.observed_at}));const {error}=await client.from('research_observations').upsert(batch,{onConflict:'id'});if(error)throw Error(error.message);}
}
