import {putMetrics} from '../tool/cloud-metrics.mjs';
import {createClient} from '@supabase/supabase-js';import {gzipSync} from 'node:zlib';import path from 'node:path';
import {Store,hash} from '../tool/store.mjs';
try{process.loadEnvFile('.env');}catch{}
const arg=name=>process.argv[process.argv.indexOf(name)+1];if(!process.argv.includes('--run')||!process.argv.includes('--email'))throw Error('Usage: node scripts/import-research.mjs --run AUDIT_UUID --email VERIFIED_OWNER_EMAIL');
const id=arg('--run'),email=arg('--email').toLowerCase();if(!/^[a-f0-9-]{36}$/.test(id))throw Error('Invalid audit ID');
const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}}),check=r=>{if(r.error)throw Error(r.error.message);return r.data;};
let owner;for(let page=1;page<=100;page++){const data=check(await db.auth.admin.listUsers({page,perPage:100}));owner=data.users.find(u=>u.email?.toLowerCase()===email);if(owner||data.users.length<100)break;}if(!owner?.email_confirmed_at)throw Error('The destination owner must already have a verified account.');
const store=new Store(path.resolve(process.env.TOOL_DATA_DIR||'.local/research'),{recover:false});
try{const run=store.run(id);if(!run||!['complete','partial'].includes(run.status))throw Error('A completed local research run is required.');
 const existing=check(await db.from('research_jobs').select('owner_id,origin').eq('id',id).maybeSingle());if(existing&&(existing.owner_id!==owner.id||existing.origin!=='operator-import'))throw Error('The run is already assigned elsewhere.');
 const site=check(await db.from('research_sites').upsert({owner_id:owner.id,url:run.url,domain:run.domain},{onConflict:'owner_id,url'}).select('id').single());
 check(await db.from('research_jobs').upsert({id,owner_id:owner.id,site_id:site.id,request_key:id,credit_grant_id:null,origin:'operator-import',status:run.status,config:run.config,summary:run.summary,created_at:run.created_at,updated_at:run.updated_at},{onConflict:'id'}));
 const files=['report','markdown'].map(kind=>{const f=store.latestArtifact(id,kind);return {kind,body:Buffer.from(f.body),mime:f.mime,ext:kind==='report'?'html':'md'};});files.push({kind:'archive',body:gzipSync(Buffer.from(JSON.stringify(store.bundle(id)))),mime:'application/gzip',ext:'json.gz'});
 for(const file of files){const digest=hash(file.body),objectPath=`${owner.id}/${id}/import/${digest}.${file.ext}`;const uploaded=await db.storage.from('research-reports').upload(objectPath,file.body,{contentType:file.mime,upsert:false});if(uploaded.error&&!/already exists|duplicate/i.test(uploaded.error.message))throw Error(uploaded.error.message);check(await db.from('research_job_artifacts').upsert({job_id:id,owner_id:owner.id,kind:file.kind,object_path:objectPath,bytes:file.body.length,sha256:digest},{onConflict:'job_id,kind'}));}
 await putMetrics(db,store.bundle(id).metrics,{owner:owner.id,purpose:run.config.purpose||run.purpose});
 console.log('Imported the real research run into its verified owner’s private library. No subscription or trial credit was created.');
}finally{store.close();}
