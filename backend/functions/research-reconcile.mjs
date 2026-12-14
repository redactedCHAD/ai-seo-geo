import {db,check,origin} from '../app-runtime.mjs';
export default async()=>{
 if(process.env.RESEARCH_WORKER_ENABLED!=='true')return;
 const client=db();check(await client.rpc('research_expire_stalled'));
 if(process.env.HOSTED_RESEARCH_ENABLED!=='true'||!process.env.RESEARCH_DISPATCH_SECRET)return;
 const queued=check(await client.from('research_jobs').select('id').eq('status','queued').order('created_at').limit(2));
 await Promise.all(queued.map(async job=>{
  try{const response=await fetch(new URL('/.netlify/functions/research-background',origin()),{method:'POST',headers:{'Content-Type':'application/json','X-Research-Dispatch':process.env.RESEARCH_DISPATCH_SECRET},body:JSON.stringify({jobId:job.id}),signal:AbortSignal.timeout(10000)});if(!response.ok)console.error('Queued report dispatch was not accepted.');}
  catch{console.error('Queued report dispatch will be retried on the next schedule.');}
 }));
};
export const config={schedule:'*/5 * * * *'};
