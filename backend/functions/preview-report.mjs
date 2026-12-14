import {route,json} from '../app-runtime.mjs';import {previewAccess} from '../preview.mjs';import {readReport} from '../report-data.mjs';
export default async req=>route(req,['GET'],async()=>{const {client,record}=await previewAccess(req,new URL(req.url).searchParams.get('id'));return json(await readReport(client,record.owner_id,record.job_id));});
export const config={path:'/api/preview/report'};
