import {putMetrics} from './cloud-metrics.mjs';
import {gzipSync} from 'node:zlib';
import {createClient} from '@supabase/supabase-js';
import {hash,now} from './store.mjs';
export async function syncAudit(store,id){
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw Error('Supabase is not configured. Local data is retained. See docs/TOOL.md.');
 const run=store.run(id);if(!run||!['complete','partial','failed','interrupted'].includes(run.status))throw Error('Finish the audit before syncing');
 const raw=Buffer.from(JSON.stringify(store.bundle(id))),digest=hash(raw),packed=gzipSync(raw),objectPath=`${id}/${digest}.json.gz`;const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});const check=r=>{if(r.error)throw Error(r.error.message);return r.data;};
 store.db.prepare("UPDATE sync_outbox SET attempts=attempts+1 WHERE run_id=?").run(id);
 try{const upload=await db.storage.from('research-archive').upload(objectPath,packed,{contentType:'application/gzip',upsert:false});if(upload.error&&!['409','Duplicate'].includes(String(upload.error.statusCode))&&!/already exists/i.test(upload.error.message))throw Error(upload.error.message);
  check(await db.from('research_archive_runs').upsert({id,domain:run.domain,url:run.url,status:run.status,purpose:run.purpose,config:run.config,summary:run.summary,source_created_at:run.created_at,object_path:objectPath,sha256:digest,archive_bytes:packed.length,raw_bytes:raw.length,schema_version:1,synced_at:now()},{onConflict:'id'}));
  await putMetrics(db,store.bundle(id).metrics,{purpose:run.config.purpose||run.purpose});
  store.db.prepare("UPDATE sync_outbox SET status='synced',error=NULL,synced_at=? WHERE run_id=?").run(now(),id);return {status:'synced',bytes:packed.length,sha256:digest};
 }catch(e){store.db.prepare("UPDATE sync_outbox SET status='pending',error=? WHERE run_id=?").run(e.message,id);throw e;}
}
