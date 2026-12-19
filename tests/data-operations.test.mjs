import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {randomBytes} from 'node:crypto';
import {seal,unseal,migrations,restoreDrill} from '../ops/research-backup.mjs';
import {processDataDeletions} from '../backend/customer-deletion.mjs';
test('encrypted application backups authenticate their contents and restore into an isolated database',async()=>{
 const bundle={version:1,schema:await migrations(),rows:{},users:[],objects:[],scope:'fixture'};
 const {tablesOf}=await import('../ops/research-backup.mjs');for(const name of tablesOf(bundle.schema))bundle.rows[name]=[];
 const key=randomBytes(32),encrypted=seal(bundle,key);assert.deepEqual(unseal(encrypted,key),bundle);encrypted[encrypted.length-1]^=1;assert.throws(()=>unseal(encrypted,key));
 const result=await restoreDrill(bundle);assert.equal(result.passed,true);assert.ok(Object.keys(result.rows).length>15);
});
test('Storage deletion failure retains the request and only its owner prefixes are removed on retry',async()=>{
 const owner='11111111-1111-4111-8111-111111111111',job='22222222-2222-4222-8222-222222222222';let fail=true,finished=0,failed=0;const removed=[];
 const query=data=>{const q={};for(const m of ['select','in','lte','lt','order','limit','eq'])q[m]=()=>q;q.then=(resolve,reject)=>Promise.resolve({data,error:null}).then(resolve,reject);return q;};
 const client={from(name){if(name==='research_jobs')return query([{id:job}]);const q=query([{id:'request'}]);q.update=()=>{failed++;return query([])};return q;},rpc:async(name)=>{if(name==='research_claim_deletion')return {data:[{id:'request',owner_id:owner,lease_token:'lease'}]};finished++;return {data:true}},storage:{from:bucket=>({list:async()=>({data:[{id:'object',name:'fixture.gz'}]}),remove:async paths=>{if(fail){fail=false;return {error:{message:'fixture outage'}}}removed.push({bucket,paths});return {data:[]}}})}};
 assert.equal((await processDataDeletions(client,{enabled:false})).deleted,0);assert.equal(finished,0);
 assert.equal((await processDataDeletions(client,{enabled:true})).failed,1);assert.equal(finished,0);assert.equal(failed,1);
 assert.equal((await processDataDeletions(client,{enabled:true})).deleted,1);assert.equal(finished,1);
 assert.ok(removed.every(x=>x.paths.every(p=>p.startsWith(owner+'/')||p.startsWith('service-errors/'+job+'/'))));
});
test('research deletion guards subscription, owner scope, intake and cancellation; completion preserves another customer',async()=>{
 const db=new PGlite();try{
  await db.exec(`create schema auth;create schema storage;create role anon;create role authenticated;create role service_role;create table auth.users(id uuid primary key,email_confirmed_at timestamptz,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint);`);
  for(const m of await migrations())await db.exec(m.sql);
  const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222',admin='33333333-3333-4333-8333-333333333333',request='44444444-4444-4444-8444-444444444444';
  for(const id of [a,b,admin])await db.query("insert into auth.users values($1,now(),'{}')",[id]);
  await db.query('insert into research_admins(owner_id) values($1)',[admin]);
  await assert.rejects(()=>db.query('select research_request_deletion($1,$2)',[admin,request]),/owner_account_protected/);
  await db.query("insert into research_subscriptions(owner_id,status) values($1,'active')",[a]);
  await assert.rejects(()=>db.query('select research_request_deletion($1,$2)',[a,request]),/cancel_subscription_first/);
  await db.query("update research_subscriptions set status='canceled' where owner_id=$1",[a]);
  for(const id of [a,b])await db.query("insert into research_sites(owner_id,url,domain) values($1,'https://example.com','example.com')",[id]);
  const deletion=(await db.query('select research_request_deletion($1,$2) id',[a,request])).rows[0].id;
  assert.equal((await db.query('select research_request_deletion($1,$2) id',[a,request])).rows[0].id,deletion);
  await assert.rejects(()=>db.query('select research_enqueue($1,$2,$3,$4,$5)',[a,'https://x.com','x.com','{}',request]),/data_deletion_pending/);
  assert.equal((await db.query('select * from research_claim_deletion($1)',[deletion])).rows.length,0);
  assert.equal((await db.query('select research_cancel_deletion($1,$2) ok',[b,deletion])).rows[0].ok,false);
  await db.query("update research_deletion_requests set execute_after=now()-interval '1 second' where id=$1",[deletion]);
  const claim=(await db.query('select * from research_claim_deletion($1)',[deletion])).rows[0];
  assert.equal((await db.query('select research_cancel_deletion($1,$2) ok',[a,deletion])).rows[0].ok,false);
  assert.equal((await db.query('select research_finish_deletion($1,$2) ok',[deletion,request])).rows[0].ok,false);
  assert.equal((await db.query('select research_finish_deletion($1,$2) ok',[deletion,claim.lease_token])).rows[0].ok,true);
  assert.equal((await db.query('select count(*)::int n from research_sites where owner_id=$1',[a])).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int n from research_sites where owner_id=$1',[b])).rows[0].n,1);
  assert.equal((await db.query('select count(*)::int n from research_profiles where id=$1',[a])).rows[0].n,1);
 }finally{await db.close();}
});
