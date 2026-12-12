import {json,identity,route,body} from '../runtime.mjs';
export default req=>route(req,async()=>{
 const{db,user}=await identity(req),input=await body(req);
 if(!/^[a-f0-9-]{36}$/i.test(input.artifactId||''))return json({error:'Invalid file'},400);
 const{data:file}=await db.from('intel_artifacts').select('object_path,filename,job_id').eq('id',input.artifactId).maybeSingle();
 if(!file)return json({error:'File not found'},404);
 const{data:job}=await db.from('intel_jobs').select('id').eq('id',file.job_id).eq('owner_id',user.id).eq('status','complete').maybeSingle();
 if(!job)return json({error:'File not found'},404);
 const{data,error}=await db.storage.from('intel-outputs').createSignedUrl(file.object_path,60,{download:file.filename});if(error)throw error;
 return json({url:data.signedUrl,expiresIn:60});
});
export const config={path:'/api/intel/download'};
