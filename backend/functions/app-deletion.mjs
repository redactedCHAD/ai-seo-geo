import {route,user,json,check,body} from '../app-runtime.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export default async req=>route(req,['GET','POST'],async()=>{
 const {client,owner}=await user(req);
 if(req.method==='GET')return json({requests:check(await client.from('research_deletion_requests').select('id,status,requested_at,execute_after,started_at,completed_at').eq('owner_id',owner.id).order('requested_at',{ascending:false}).limit(10))});
 const input=await body(req,1024);
 try{
  if(input.action==='cancel'&&uuid.test(input.id))return json({cancelled:check(await client.rpc('research_cancel_deletion',{p_owner:owner.id,p_id:input.id}))});
  if(input.action!=='request'||!uuid.test(input.requestKey)||String(input.email||'').trim().toLowerCase()!==owner.email.toLowerCase())return json({error:'Confirm your verified email to request deletion.'},400);
  const id=check(await client.rpc('research_request_deletion',{p_owner:owner.id,p_request:input.requestKey}));return json({id});
 }catch(error){
  const known={owner_account_protected:'The protected owner account requires an operator-reviewed deletion.',research_in_progress:'Wait for all current reports to finish before requesting deletion.',cancel_subscription_first:'Cancel your subscription and wait for its current period to end before deleting your saved research.'};
  for(const [code,message]of Object.entries(known))if(error.message.includes(code))return json({error:message},409);throw error;
 }
});
export const config={path:'/api/app/deletion'};
