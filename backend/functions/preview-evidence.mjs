import {route,json} from '../app-runtime.mjs';import {previewAccess} from '../preview.mjs';import {readEvidence} from '../report-data.mjs';
export default async req=>route(req,['GET'],async()=>{const query=new URL(req.url).searchParams,{client,record}=await previewAccess(req,query.get('id'));if(!/^[a-f0-9-]{36}$/.test(query.get('evidence')||''))return json({error:'Invalid evidence.'},400);return json(await readEvidence(client,record.owner_id,record.job_id,query.get('evidence')));});
export const config={path:'/api/preview/evidence'};
