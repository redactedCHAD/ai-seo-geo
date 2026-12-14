import {timingSafeEqual} from 'node:crypto';
import {db,json} from '../app-runtime.mjs';import {executeResearch} from '../../worker/research.mjs';
export default async req=>{
 const expected=process.env.RESEARCH_DISPATCH_SECRET||'',provided=req.headers.get('x-research-dispatch')||'';
 if(!/^[a-f0-9]{64}$/.test(expected)||!/^[a-f0-9]{64}$/.test(provided)||!timingSafeEqual(Buffer.from(expected),Buffer.from(provided)))return json({error:'Unauthorized'},401);
 if(process.env.RESEARCH_WORKER_ENABLED!=='true')return json({error:'Worker disabled'},503);
 const input=await req.json();if(!/^[a-f0-9-]{36}$/.test(input.jobId||''))return json({error:'Invalid job'},400);
 await executeResearch(db(),input.jobId);return json({finished:true});
};
