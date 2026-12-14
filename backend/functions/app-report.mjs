import {route,user,json} from '../app-runtime.mjs';import {readReport} from '../report-data.mjs';
export default async req=>route(req,['GET'],async()=>{const {client,owner}=await user(req),id=new URL(req.url).searchParams.get('id');if(!/^[a-f0-9-]{36}$/.test(id||''))return json({error:'Invalid report.'},400);return json(await readReport(client,owner.id,id));});
export const config={path:'/api/app/report'};
