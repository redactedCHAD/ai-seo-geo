import {db,check,origin} from '../app-runtime.mjs';
export default async()=>{
 if(process.env.CUSTOMER_DATA_DELETION_ENABLED!=='true'||process.env.BACKUP_RESTORE_VERIFIED!=='true')return;
 const queued=check(await db().from('research_deletion_requests').select('id').in('status',['queued','failed']).lte('execute_after',new Date().toISOString()).lt('attempts',3).limit(1));if(!queued.length)return;
 const response=await fetch(new URL('/.netlify/functions/research-deletion-background',origin()),{method:'POST',headers:{'X-Research-Dispatch':process.env.RESEARCH_DISPATCH_SECRET||''},signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('Research deletion dispatch was not accepted.');
};
export const config={schedule:'15 * * * *'};
