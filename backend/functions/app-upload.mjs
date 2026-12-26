import {isAdmin} from '../admin.mjs';
import {randomUUID} from 'node:crypto';
import {researchAccess} from '../family-trial.mjs';
import {route,user,json,body,check} from '../app-runtime.mjs';import {parseUpload} from '../../tool/inputs.mjs';import {createHash} from 'node:crypto';
export default async req=>route(req,['POST'],async()=>{
 const {client,owner}=await user(req);const admin=await isAdmin(client,owner.id);if(!await researchAccess(client,owner,admin))return json({error:'CSV audit testing is limited to invited accounts.'},403);const input=await body(req,2800000);
 if(!['gsc','ga4'].includes(input.kind)||typeof input.bodyBase64!=='string'||!/^[A-Za-z0-9+/]*={0,2}$/.test(input.bodyBase64))return json({error:'Choose a GSC or GA4 CSV export.'},400);
 const buffer=Buffer.from(input.bodyBase64,'base64');if(!buffer.length||buffer.length>2000000)return json({error:'CSV files must be 2 MB or smaller for the hosted beta.'},400);
 let parsed;try{parsed=parseUpload(new TextDecoder('utf-8',{fatal:true}).decode(buffer),input.kind);}catch(e){return json({error:e.message},400);}
 const id=randomUUID(),sha256=createHash('sha256').update(buffer).digest('hex'),filename=String(input.filename||input.kind+'.csv').replace(/[^a-zA-Z0-9._ -]/g,'_').slice(0,160);
 const reserved=await client.rpc('research_reserve_upload',{p_owner:owner.id,p_id:id,p_kind:input.kind,p_filename:filename,p_bytes:buffer.length,p_hash:sha256});if(reserved.error){if(reserved.error.message.includes('daily_upload_limit'))return json({error:'Daily limit reached: 10 CSV uploads per account.'},429);check(reserved);}
 try{check(await client.storage.from('research-reports').upload(reserved.data,buffer,{contentType:'text/csv',upsert:false}));check(await client.from('research_uploads').update({status:'ready',metadata:parsed.metadata}).eq('id',id));}catch(e){await client.from('research_uploads').update({status:'failed'}).eq('id',id);throw e;}
 return json({id,kind:input.kind,rows:parsed.rows.length,sha256},201);
});
export const config={path:'/api/app/upload'};
