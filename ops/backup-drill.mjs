import fs from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {capture,migrations,seal,unseal,restoreDrill} from './research-backup.mjs';
await fs.mkdir('.local/backups',{recursive:true});
const keyPath='.local/backups/recovery-key';let key;try{key=await fs.readFile(keyPath)}catch(error){if(error.code!=='ENOENT')throw error;key=randomBytes(32);await fs.writeFile(keyPath,key,{flag:'wx',mode:0o600});}
const client=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false},global:{fetch:(url,options={})=>fetch(url,{...options,signal:AbortSignal.any([AbortSignal.timeout(30000),...(options.signal?[options.signal]:[])])})}});
const bundle=await capture(client,await migrations(),{progress:event=>console.log(JSON.stringify(event))});
const file='.local/backups/research-'+new Date().toISOString().replace(/[:.]/g,'-')+'.sggb';
await fs.writeFile(file,seal(bundle,key),{flag:'wx',mode:0o600});
const reopened=unseal(await fs.readFile(file),key),result=await restoreDrill(reopened);
await fs.writeFile(file+'.drill.json',JSON.stringify(result,null,2));
// Keep restored report samples local for browser rendering checks, never in publish/.
for(const origin of ['guest-preview','hosted','operator-import']){const job=reopened.rows.research_jobs.find(j=>j.origin===origin&&reopened.rows.research_job_artifacts.some(a=>a.job_id===j.id&&a.kind==='report'));if(!job)continue;const artifact=reopened.rows.research_job_artifacts.find(a=>a.job_id===job.id&&a.kind==='report');const object=reopened.objects.find(o=>o.bucket==='research-reports'&&o.path===artifact.object_path);await fs.writeFile('.local/backups/restored-'+origin+'.html',Buffer.from(object.data,'base64'));}
console.log(JSON.stringify({file,passed:result.passed,tables:Object.keys(result.rows).length,objects:result.objectsVerified,restoredReports:result.sampleReports.length,elapsedMs:result.elapsedMs,scope:result.scope}));
