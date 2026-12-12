import {json,identity,route,body} from '../runtime.mjs';
export default req=>route(req,async()=>{
 const{db,user}=await identity(req);
 if(process.env.INTEL_RUNNER_ENABLED!=='true')return json({error:'Hosted private reports are not enabled'},503);
 const invited=(process.env.INTEL_INVITED_EMAILS||'').split(',').map(s=>s.trim().toLowerCase());
 if(!invited.includes(user.email.toLowerCase()))return json({error:'This beta is invitation only'},403);
 const input=await body(req);
 if(!['distropixel','seolittleton'].includes(input.siteKey)||!/^[a-f0-9-]{36}$/i.test(input.requestId||''))return json({error:'Select a configured property and request ID'},400);
 const{data,error}=await db.rpc('intel_enqueue',{p_owner:user.id,p_site:input.siteKey,p_request:input.requestId});
 if(error)return json({error:'The queue is full for this account. Please try later.'},429);
 return json({id:data,status:'queued',mode:'saved-report'},202);
});
export const config={path:'/api/intel/jobs'};
