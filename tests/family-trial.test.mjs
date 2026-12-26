import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {migrations} from '../ops/research-backup.mjs';
import {familyIdentity,digest} from '../backend/family-trial.mjs';
import {familyIntent} from '../app-ui/family-intent.mjs';
import redeem from '../backend/functions/app-family-trial.mjs';

test('family invitation survives email return without leaving token in the route and expires locally',()=>{
 let value;const storage={setItem:(_k,v)=>value=v,getItem:()=>value,removeItem:()=>value=null},token='a'.repeat(64),clock=100000;
 assert.equal(familyIntent('https://seogeogo.com/app/?invite=family#invite='+token,storage,clock).token,token);
 assert.equal(familyIntent('https://seogeogo.com/app/',storage,clock+1000).token,token);
 assert.equal(familyIntent('https://seogeogo.com/app/',storage,clock+7*86400000),null);
 assert.equal(familyIntent('https://seogeogo.com/app/#invite=not-valid',storage,clock),null);
 assert.equal(familyIdentity('D.yorapperal+ff@googlemail.com'),familyIdentity('dyorapperal@gmail.com'));
});
test('family redeem requires authentication and correct origin before any grant',async()=>{
 assert.equal((await redeem(new Request('https://seogeogo.com/api/app/family-trial',{method:'POST',headers:{Origin:'https://seogeogo.com'},body:'{}'}))).status,401);
 assert.equal((await redeem(new Request('https://seogeogo.com/api/app/family-trial',{method:'POST',headers:{Origin:'https://other.example'},body:'{}'}))).status,403);
});
test('finite verified no-card trials preserve paid/admin gates, credits, expiry, budget and deletion fencing',async()=>{
 const db=new PGlite();try{
  await db.exec(`create schema auth;create schema storage;create role anon;create role authenticated;create role service_role;create table auth.users(id uuid primary key,email_confirmed_at timestamptz,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint);`);
  for(const m of await migrations())await db.exec(m.sql);
  const a=randomUUID(),b=randomUUID(),c=randomUUID(),d=randomUUID(),admin=randomUUID(),campaign=randomUUID(),token=digest('fixture-invite');
  for(const id of [a,b,c,d,admin])await db.query("insert into auth.users values($1,now(),'{}')",[id]);
  await db.query('insert into research_admins(owner_id) values($1)',[admin]);
  await db.query("insert into research_ff_campaigns(id,token_hash,expires_at,max_redemptions,max_reserved_usd) values($1,$2,now()+interval '7 days',2,.65)",[campaign,token]);
  const claim=(owner,hash=familyIdentity(owner+'@example.com'),invite=token)=>db.query('select research_ff_redeem($1,$2,$3) result',[owner,invite,hash]);
  await assert.rejects(()=>claim(admin),/owner_already_unlimited/);
  await db.query('update auth.users set email_confirmed_at=null where id=$1',[a]);await assert.rejects(()=>claim(a),/verify_email/);await db.query('update auth.users set email_confirmed_at=now() where id=$1',[a]);
  await assert.rejects(()=>claim(a,undefined,'b'.repeat(64)),/invite_unavailable/);
  const first=(await claim(a)).rows[0].result;assert.equal(first.alreadyClaimed,false);assert.equal((await claim(a)).rows[0].result.alreadyClaimed,true);
  assert.equal((await db.query('select count(*) n from research_credit_grants where owner_id=$1',[a])).rows[0].n,1);
  assert.equal((await db.query('select count(*) n from research_subscriptions where owner_id=$1',[a])).rows[0].n,0);
  assert.equal((await db.query("select research_trial_grant($1,'stripe-double',now()+interval '7 days') ok",[a])).rows[0].ok,false);
  await assert.rejects(()=>claim(b,familyIdentity(a+'@example.com')),/trial_already_used/);
  await claim(b);await assert.rejects(()=>claim(c),/invite_full/);
  await db.query('update research_ff_campaigns set active=false where id=$1',[campaign]);await assert.rejects(()=>claim(c),/invite_unavailable/);
  await db.query("update research_ff_campaigns set active=true,expires_at=now()-interval '1 second' where id=$1",[campaign]);await assert.rejects(()=>claim(c),/invite_unavailable/);
  await db.query("update research_ff_campaigns set expires_at=now()+interval '1 day' where id=$1",[campaign]);
  const enqueue=(owner,key=randomUUID(),reserve=.3)=>db.query('select research_enqueue($1,$2,$3,$4,$5) id',[owner,'https://example.com/','example.com',JSON.stringify({plan:{totalReserved:reserve}}),key]);
  await assert.rejects(()=>enqueue(c),/subscription_required/);
  const key=randomUUID(),job=(await enqueue(a,key)).rows[0].id;assert.equal((await enqueue(a,key)).rows[0].id,job);
  await assert.rejects(()=>enqueue(a),/no_credits/);
  await db.query("update research_jobs set status='failed' where id=$1",[job]);await db.query('select research_refund_failed($1)',[job]);
  await assert.rejects(()=>enqueue(a,randomUUID(),1.01),/ff_quote_required/);
  const retry=(await enqueue(a)).rows[0].id;await db.query("update research_jobs set status='failed' where id=$1",[retry]);await db.query('select research_refund_failed($1)',[retry]);
  await assert.rejects(()=>enqueue(a),/ff_retry_limit/);await assert.rejects(()=>enqueue(b),/ff_budget_limit/);
  assert.equal((await db.query('select used from research_credit_grants where owner_id=$1',[b])).rows[0].used,0);
  await db.query("update research_ff_redemptions set expires_at=now()-interval '1 second' where owner_id=$1",[b]);await assert.rejects(()=>enqueue(b),/subscription_required/);
  assert.equal((await db.query('select research_enqueue($1,$2,$3,$4,$5) id',[admin,'https://example.com/','example.com','{}',randomUUID()])).rows.length,1);
  await db.query('select research_request_deletion($1,$2)',[a,randomUUID()]);await assert.rejects(()=>enqueue(a),/data_deletion_pending/);
  await db.exec('set role authenticated');await assert.rejects(()=>db.query('select * from research_ff_campaigns'),/permission denied/);await assert.rejects(()=>db.query('select research_ff_redeem($1,$2,$3)',[c,token,familyIdentity('forged@example.com')]),/permission denied/);
 }finally{await db.close();}
});
