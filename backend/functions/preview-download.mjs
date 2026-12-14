import {route,json,body} from '../app-runtime.mjs';import {previewAccess} from '../preview.mjs';import {signDownload} from '../report-data.mjs';
export default async req=>route(req,['POST'],async()=>{const input=await body(req),{client,record}=await previewAccess(req,input.id);return json(await signDownload(client,record.owner_id,record.job_id,input.kind));});
export const config={path:'/api/preview/download'};
