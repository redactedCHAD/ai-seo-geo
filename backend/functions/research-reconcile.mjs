import {db,check} from '../app-runtime.mjs';
export default async()=>{if(process.env.RESEARCH_WORKER_ENABLED!=='true')return;check(await db().rpc('research_expire_stalled'));};
export const config={schedule:'*/5 * * * *'};
