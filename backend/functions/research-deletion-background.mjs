import {timingSafeEqual} from 'node:crypto';
import {db,json} from '../app-runtime.mjs';
import {processDataDeletions} from '../customer-deletion.mjs';
export default async req=>{
 if(req.method!=='POST')return json({error:'Method not allowed'},405);
 const expected=process.env.RESEARCH_DISPATCH_SECRET||'',provided=req.headers.get('x-research-dispatch')||'';
 if(!/^[a-f0-9]{64}$/.test(expected)||!/^[a-f0-9]{64}$/.test(provided)||!timingSafeEqual(Buffer.from(expected),Buffer.from(provided)))return json({error:'Unauthorized'},401);
 if(process.env.CUSTOMER_DATA_DELETION_ENABLED!=='true'||process.env.BACKUP_RESTORE_VERIFIED!=='true')return json({error:'Deletion is not enabled'},503);
 const result=await processDataDeletions(db(),{enabled:true,limit:1});console.log('Customer research deletion:',JSON.stringify(result));return json(result);
};
