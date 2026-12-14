import {createHash,createHmac,timingSafeEqual} from 'node:crypto';import {db,check} from './app-runtime.mjs';
export const previewEnabled=()=>process.env.GUEST_PREVIEW_ENABLED==='true'&&Date.parse(process.env.GUEST_PREVIEW_UNTIL||'')>Date.now();
export const previewToken=request=>createHmac('sha256',process.env.RESEARCH_DISPATCH_SECRET).update('seogeogo-preview:'+request).digest('hex');
export const digest=value=>createHash('sha256').update(value).digest('hex');
export async function previewAccess(req,id){
 const token=req.headers.get('x-preview-token')||'';if(!/^[a-f0-9-]{36}$/.test(id||'')||!/^[a-f0-9]{64}$/.test(token))throw Object.assign(Error('Open your original report link.'),{status:401});
 const client=db(),record=check(await client.from('research_previews').select('id,owner_id,job_id,token_hash,expires_at').eq('id',id).maybeSingle());
 if(!record||Date.parse(record.expires_at)<=Date.now()||!timingSafeEqual(Buffer.from(digest(token),'hex'),Buffer.from(record.token_hash,'hex')))throw Object.assign(Error('This report link is invalid or expired.'),{status:404});
 const job=check(await client.from('research_jobs').select('id').eq('id',record.job_id).eq('owner_id',record.owner_id).eq('origin','guest-preview').maybeSingle());if(!job)throw Object.assign(Error('Preview not found.'),{status:404});return {client,record};
}
