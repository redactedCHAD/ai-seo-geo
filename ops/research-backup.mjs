import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import {PGlite} from '@electric-sql/pglite';
export const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
export function seal(data,key){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);const payload=Buffer.concat([cipher.update(gzipSync(Buffer.from(JSON.stringify(data)))),cipher.final()]);return Buffer.concat([Buffer.from('SGGBK001'),iv,cipher.getAuthTag(),payload]);}
export function unseal(bytes,key){if(bytes.subarray(0,8).toString()!=='SGGBK001')throw Error('Unknown backup format');const decipher=createDecipheriv('aes-256-gcm',key,bytes.subarray(8,20));decipher.setAuthTag(bytes.subarray(20,36));return JSON.parse(gunzipSync(Buffer.concat([decipher.update(bytes.subarray(36)),decipher.final()])));}
export async function migrations(){return Promise.all((await fs.readdir('supabase/migrations')).filter(n=>n.endsWith('.sql')).sort().map(async name=>({name,sql:await fs.readFile(path.join('supabase/migrations',name),'utf8')})));}
export function tablesOf(schema){return [...new Set(schema.flatMap(m=>[...m.sql.matchAll(/create table\s+(?:if not exists\s+)?(?:public\.)?((?:research_|intel_)\w+)/gi)].map(m=>m[1])))];}
async function tableRows(client,name){const all=[];for(let offset=0;;offset+=1000){const r=await client.from(name).select('*').range(offset,offset+999);if(r.error)throw Error(name+': '+r.error.message);all.push(...r.data);if(r.data.length<1000)break;}return all.sort((a,b)=>stable(a).localeCompare(stable(b)));}
async function collectRows(client,tables){const output={};for(const name of tables)output[name]=await tableRows(client,name);return output;}
async function walk(bucket,progress){
 const files=[],pending=[''],seen=new Set();let scanned=0;
 while(pending.length){const batch=pending.splice(0,4);await Promise.all(batch.map(async prefix=>{
  if(seen.has(prefix))throw Error('Repeated Storage prefix');seen.add(prefix);if(seen.size>10000)throw Error('Storage listing limit reached');
  for(let offset=0;;offset+=1000){const r=await bucket.list(prefix,{limit:1000,offset});if(r.error)throw Error('Cannot list private objects');for(const e of r.data){if(!e.name||['.','..'].includes(e.name)||e.name.includes('/'))throw Error('Invalid Storage entry');const name=prefix?prefix+'/'+e.name:e.name;if(e.id==null)pending.push(name);else files.push(name);}if(r.data.length<1000)break;}
  scanned++;if(scanned%20===0)progress({stage:'directories_scanned',count:scanned,files:files.length});
 }));}
 return files.sort();
}
export async function capture(client,schema,{maxBytes=512*1024*1024,progress=()=>{}}={}){
 const tables=tablesOf(schema),rows=await collectRows(client,tables);
 progress({stage:'rows_captured',tables:tables.length,rows:Object.values(rows).reduce((n,r)=>n+r.length,0)});
 if([...(rows.research_jobs||[]),...(rows.intel_jobs||[])].some(j=>['queued','running'].includes(j.status)))throw Error('Wait for queued and running jobs before this quiescent backup.');
 const users=[];for(let page=1;;page++){const r=await client.auth.admin.listUsers({page,perPage:1000});if(r.error)throw Error('Cannot capture identity references');users.push(...r.data.users.map(u=>({id:u.id,email_confirmed_at:u.email_confirmed_at||null,raw_user_meta_data:u.user_metadata||{}})));if(r.data.users.length<1000)break;}
 const objects=[];let bytes=0;
 for(const name of ['research-reports','research-archive','intel-outputs']){
  const bucket=client.storage.from(name);const paths=await walk(bucket,progress);progress({stage:'private_objects',bucket:name,count:paths.length});for(let at=0;at<paths.length;at+=4)await Promise.all(paths.slice(at,at+4).map(async objectPath=>{
   const r=await bucket.download(objectPath);if(r.error)throw Error('Cannot read private object');const data=Buffer.from(await r.data.arrayBuffer());bytes+=data.length;if(bytes>maxBytes)throw Error('Backup exceeds the configured local size limit');objects.push({bucket:name,path:objectPath,sha256:hash(data),bytes:data.length,data:data.toString('base64')});if(objects.length%25===0)progress({stage:'objects_captured',objects:objects.length,bytes});
  }));
 }
 if(stable(rows)!==stable(await collectRows(client,tables)))throw Error('Research rows changed during backup. No snapshot was accepted.');
 return {version:1,createdAt:new Date().toISOString(),project:new URL(process.env.SUPABASE_URL).hostname,schema,rows,users,objects,totalBytes:bytes,scope:'Application rows, identity references and private objects; excludes managed Auth credentials, sessions, platform configuration and provider credentials.'};
}
export async function restoreDrill(bundle){
 const start=Date.now(),db=new PGlite();
 try{
  await db.exec(`create schema auth;create schema storage;create role anon;create role authenticated;create role service_role;create table auth.users(id uuid primary key,email_confirmed_at timestamptz,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint);`);
  for(const m of bundle.schema)await db.exec(m.sql);
  await db.exec('alter table auth.users disable trigger user');
  for(const u of bundle.users)await db.query('insert into auth.users(id,email_confirmed_at,raw_user_meta_data) values($1,$2,$3)',[u.id,u.email_confirmed_at,JSON.stringify(u.raw_user_meta_data)]);
  const restored={};
  for(const name of tablesOf(bundle.schema)){
   const columns=(await db.query('select column_name,data_type from information_schema.columns where table_schema=$1 and table_name=$2',['public',name])).rows;
   for(const row of bundle.rows[name]){const keys=Object.keys(row);const values=keys.map(k=>row[k]===null?null:['json','jsonb'].includes(columns.find(c=>c.column_name===k)?.data_type)?JSON.stringify(row[k]):row[k]);await db.query(`insert into "${name}" (${keys.map(k=>'"'+k+'"').join(',')}) values (${keys.map((_,i)=>'$'+(i+1)).join(',')})`,values);}
   restored[name]=Number((await db.query(`select count(*)::int as count from "${name}"`)).rows[0].count);if(restored[name]!==bundle.rows[name].length)throw Error('Restored row count differs: '+name);
   const normalize=row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,v!==null&&columns.find(c=>c.column_name===k)?.data_type.includes('timestamp')?new Date(v).toISOString():v]));
   const canonical=rows=>rows.map(normalize).map(stable).sort().join('\n');
   if(canonical((await db.query(`select * from "${name}"`)).rows)!==canonical(bundle.rows[name]))throw Error('Restored row contents differ: '+name);
  }
  for(const object of bundle.objects){const data=Buffer.from(object.data,'base64');if(data.length!==object.bytes||hash(data)!==object.sha256)throw Error('Private object integrity check failed');}
  for(const artifact of bundle.rows.research_job_artifacts||[]){const object=bundle.objects.find(o=>o.bucket==='research-reports'&&o.path===artifact.object_path);if(!object||object.sha256!==artifact.sha256||object.bytes!==artifact.bytes)throw Error('Artifact manifest mismatch');}
  const sampleReports=(bundle.rows.research_job_artifacts||[]).filter(a=>a.kind==='report').map(a=>({job:a.job_id,origin:bundle.rows.research_jobs.find(j=>j.id===a.job_id)?.origin,sha256:a.sha256}));
  return {checkedAt:new Date().toISOString(),elapsedMs:Date.now()-start,rows:restored,objectsVerified:bundle.objects.length,sampleReports,scope:bundle.scope,passed:true};
 }finally{await db.close();}
}
