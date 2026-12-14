import {gunzipSync} from 'node:zlib';import {route,user,json,check} from '../app-runtime.mjs';
export default async req=>route(req,['GET'],async()=>{
 const {client,owner}=await user(req),query=new URL(req.url).searchParams,id=query.get('evidence'),job=query.get('id');
 if(!/^[a-f0-9-]{36}$/.test(id||'')||!/^[a-f0-9-]{36}$/.test(job||''))return json({error:'Invalid evidence request.'},400);
 const row=check(await client.from('research_evidence').select('*').eq('id',id).eq('job_id',job).eq('owner_id',owner.id).maybeSingle());if(!row)return json({error:'Evidence not found.'},404);if(!row.object_path)return json({error:'This response is still being collected.'},409);
 const file=check(await client.storage.from('research-reports').download(row.object_path));const stored=JSON.parse(gunzipSync(Buffer.from(await file.arrayBuffer()),{maxOutputLength:32*1024*1024}).toString('utf8'));
 return json({source:row.source,endpoint:row.endpoint,status:row.status,sha256:row.sha256,request:stored.request,headers:stored.headers_json?JSON.parse(stored.headers_json):{},body:(stored.body||'').slice(0,150000),displayTruncated:(stored.body||'').length>150000,note:'The full original response bytes are retained in your private evidence archive.'});
});
export const config={path:'/api/app/evidence'};
