import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {randomUUID} from 'node:crypto';
test('job queue enforces request idempotency, quota, ownership and completion fencing',async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated;create schema storage;create table storage.buckets(id text,name text,public boolean,file_size_limit bigint);`);
 await db.exec(await readFile('supabase/migrations/202612120001_intel_jobs.sql','utf8'));
 const owner=randomUUID(),other=randomUUID(),request=randomUUID();await db.query('insert into auth.users values($1),($2)',[owner,other]);
 const rows=async(sql,args=[])=> (await db.query(sql,args)).rows;
 const enqueue=async(key=request)=> (await rows("select intel_enqueue($1,'seolittleton',$2) id",[owner,key]))[0].id;
 const id=await enqueue();assert.equal(await enqueue(),id);await enqueue(randomUUID());await enqueue(randomUUID());await assert.rejects(()=>enqueue(randomUUID()),/allowance/);
 const job=(await rows('select * from intel_claim()'))[0];
 assert.equal((await rows('select intel_finish($1,$2,$3) ok',[job.id,randomUUID(),'[]']))[0].ok,false);
 const files=['report','markdown','dashboard'].map(kind=>({kind,filename:kind,object_path:`${owner}/${job.id}/${job.lease_token}/${kind}`,bytes:10}));
 assert.equal((await rows('select intel_finish($1,$2,$3) ok',[job.id,job.lease_token,JSON.stringify(files)]))[0].ok,true);
 await db.exec('set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[other]);
 assert.equal((await rows('select * from intel_jobs')).length,0);assert.equal((await rows('select * from intel_artifacts')).length,0);
 await assert.rejects(()=>rows('select * from intel_claim()'),/permission denied/);
 await db.exec('reset role');
 }finally{await db.close();}
});
