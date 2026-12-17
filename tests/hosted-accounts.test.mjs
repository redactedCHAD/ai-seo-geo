import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import webhook from '../backend/functions/app-stripe-webhook.mjs';
test('hosted trial credits, owner isolation, idempotent enqueue and failure refunds',async()=>{
 const db=new PGlite();try{await db.exec(`create schema auth;create schema storage;create role anon;create role authenticated;create role service_role;create table auth.users(id uuid primary key,email_confirmed_at timestamptz,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint);`);
 await db.exec(await readFile('supabase/migrations/202612130002_hosted_accounts.sql','utf8'));await db.exec(await readFile('supabase/migrations/202612130003_research_execution.sql','utf8'));for(const migration of ['202612130004_imported_reports','202612130005_research_uploads','202612130006_checkout_sessions','202612130007_research_observations','202612140001_google_connections','202612140002_worker_progress','202612140003_evidence_index','202612140004_admin_previews','202612150001_admin_operations','202612170001_unresolved_provider_calls','202612170002_cost_reconciliation','202612170003_guest_preview_30_days','202612170004_preview_purge'])await db.exec(await readFile('supabase/migrations/'+migration+'.sql','utf8'));const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222',key='33333333-3333-4333-8333-333333333333';await db.query('insert into auth.users values($1,now(),$3),($2,now(),$3)',[a,b,JSON.stringify({display_name:'Owner'})]);
 const checkoutA=(await db.query('select research_open_checkout($1,$2) lock',[a,'solo'])).rows[0].lock;const checkoutB=(await db.query('select research_open_checkout($1,$2) lock',[a,'solo'])).rows[0].lock;assert.equal(checkoutA.token,checkoutB.token);await assert.rejects(()=>db.query('select research_open_checkout($1,$2)',[a,'agency']),/another_plan_checkout_open/);
 for(let i=0;i<10;i++)await db.query('select research_reserve_upload($1,gen_random_uuid(),$2,$3,$4,$5)',[a,'gsc','fixture.csv',10,'fixture-hash']);await assert.rejects(()=>db.query('select research_reserve_upload($1,gen_random_uuid(),$2,$3,$4,$5)',[a,'gsc','fixture.csv',10,'fixture-hash']),/daily_upload_limit/);
 assert.equal((await db.query("select research_trial_grant($1,'sub_trial',now()+interval '7 days') ok",[a])).rows[0].ok,true);assert.equal((await db.query("select research_trial_grant($1,'sub_other',now()+interval '7 days') ok",[a])).rows[0].ok,false);
 await db.query("insert into research_subscriptions(owner_id,status,plan) values($1,'trialing','solo')",[a]);const enqueue=()=>db.query('select research_enqueue($1,$2,$3,$4,$5) id',[a,'https://example.com','example.com','{}',key]);const id=(await enqueue()).rows[0].id;assert.equal((await enqueue()).rows[0].id,id);assert.equal((await db.query('select used from research_credit_grants where owner_id=$1',[a])).rows[0].used,1);
 await assert.rejects(()=>db.query('select research_enqueue($1,$2,$3,$4,$5)',[a,'https://example.org','example.org','{}','44444444-4444-4444-8444-444444444444']),/no_credits/);
 await db.query("update research_jobs set status='failed' where id=$1",[id]);assert.equal((await db.query('select research_refund_failed($1) ok',[id])).rows[0].ok,true);assert.equal((await db.query('select research_refund_failed($1) ok',[id])).rows[0].ok,false);assert.equal((await db.query('select used from research_credit_grants where owner_id=$1',[a])).rows[0].used,0);

 const second=(await db.query('select research_enqueue($1,$2,$3,$4,$5) id',[a,'https://example.org','example.org','{}','44444444-4444-4444-8444-444444444444'])).rows[0].id;
 const claim=(await db.query('select * from research_claim($1)',[second])).rows[0];assert.ok(claim.lease_token);assert.equal((await db.query('select * from research_claim($1)',[second])).rows.length,0);
 assert.equal((await db.query('select research_checkpoint($1,$2,$3,$4) ok',[second,key,'bad','hash'])).rows[0].ok,false);

 assert.equal((await db.query('select research_checkpoint_v2($1,$2,$3,$4,$5) ok',[second,key,'bad','hash','{}'])).rows[0].ok,false);
 assert.equal((await db.query('select research_checkpoint_v2($1,$2,$3,$4,$5) ok',[second,claim.lease_token,'checkpoint','digest',JSON.stringify({phase:'research',done:3,total:20})])).rows[0].ok,true);
 assert.equal((await db.query('select research_heartbeat($1,$2) ok',[second,claim.lease_token])).rows[0].ok,true);
 const checkpoint=(await db.query('select checkpoint_path,summary from research_jobs where id=$1',[second])).rows[0];assert.equal(checkpoint.checkpoint_path,'checkpoint');assert.equal(checkpoint.summary.progress.done,3);
 await db.query("insert into research_google_connections(owner_id,provider,status) values($1,'gsc','not_connected')",[a]);
 await db.query("insert into research_plans(owner_id,config,quote,expires_at) values($1,'{}','{}',now()+interval '5 minutes')",[a]);
 await db.query("insert into research_evidence(id,owner_id,job_id,source,endpoint,status,started_at) values(gen_random_uuid(),$1,$2,'website','fixture','complete',now())",[a,second]);
 const prefix=a+'/'+second+'/'+claim.lease_token+'/';const artifacts=['report','markdown','archive'].map(kind=>({kind,object_path:prefix+kind,bytes:1,sha256:'fixture'}));
 assert.equal((await db.query('select research_finish($1,$2,$3,$4,$5,$6) ok',[second,key,'complete','{}',null,JSON.stringify(artifacts)])).rows[0].ok,false);
 assert.equal((await db.query('select research_finish($1,$2,$3,$4,$5,$6) ok',[second,claim.lease_token,'complete','{}',null,JSON.stringify(artifacts)])).rows[0].ok,true);
 assert.equal((await db.query('select count(*) n from research_job_artifacts')).rows[0].n,3);


 // A service-assigned admin can run without a plan or credits; old artifacts stay untouched.
 const beforeUsed=(await db.query('select sum(used) n from research_credit_grants where owner_id=$1',[a])).rows[0].n;
 await db.query('insert into research_admins(owner_id) values($1)',[a]);await db.query("update research_subscriptions set status='canceled' where owner_id=$1",[a]);
 const adminJob=(await db.query('select research_enqueue($1,$2,$3,$4,gen_random_uuid()) id',[a,'https://example.com','example.com','{}'])).rows[0].id;
 const exempt=(await db.query('select billing_exempt,credit_grant_id from research_jobs where id=$1',[adminJob])).rows[0];assert.equal(exempt.billing_exempt,true);assert.equal(exempt.credit_grant_id,null);
 assert.equal((await db.query('select sum(used) n from research_credit_grants where owner_id=$1',[a])).rows[0].n,beforeUsed);assert.equal((await db.query('select count(*) n from research_job_artifacts where job_id=$1',[second])).rows[0].n,3);
 const stalled=(await db.query('select * from research_claim($1)',[adminJob])).rows[0];assert.ok(stalled.lease_token);
 await db.query("insert into research_evidence(id,owner_id,job_id,source,endpoint,status,started_at,cost_estimate) values(gen_random_uuid(),$1,$2,'moz','moz.web.url.metrics','pending',now(),0.08)",[a,adminJob]);
 await db.query("update research_jobs set lease_until=now()-interval '1 second' where id=$1",[adminJob]);
 assert.equal((await db.query('select research_expire_stalled() n')).rows[0].n,1);
 const unresolved=(await db.query('select status,cost_estimate,cost_actual,error from research_evidence where job_id=$1',[adminJob])).rows[0];
 assert.equal(unresolved.status,'uncertain');assert.equal(unresolved.cost_estimate,.08);assert.equal(unresolved.cost_actual,null);assert.match(unresolved.error,/Verify the provider charge/);
 assert.equal((await db.query('select status from research_jobs where id=$1',[adminJob])).rows[0].status,'failed');
 const unresolvedId=(await db.query('select id from research_evidence where job_id=$1',[adminJob])).rows[0].id;
 const reconcileKey='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 await assert.rejects(()=>db.query('select research_reconcile_cost($1,$2,$3,$4,$5,$6)',[b,unresolvedId,.06,'provider-call','Verified against provider invoice details',reconcileKey]),/admin_required/);
 assert.equal((await db.query('select research_reconcile_cost($1,$2,$3,$4,$5,$6) ok',[a,unresolvedId,.06,'provider-call','Verified against provider invoice details',reconcileKey])).rows[0].ok,true);
 assert.equal((await db.query('select research_reconcile_cost($1,$2,$3,$4,$5,$6) ok',[a,unresolvedId,.06,'provider-call','Verified against provider invoice details',reconcileKey])).rows[0].ok,true);
 assert.equal((await db.query('select cost_actual,call_id from research_evidence where id=$1',[unresolvedId])).rows[0].cost_actual,.06);
 assert.equal((await db.query("select count(*) n from research_admin_events where action='cost_reconciled'")).rows[0].n,1);
 const guest='55555555-5555-4555-8555-555555555555';await db.query("insert into auth.users values($1,now(),'{}')",[guest]);
 const previewRequest='66666666-6666-4666-8666-666666666666';
 const preview=async(request=previewRequest)=>db.query('select research_preview_enqueue($1,$2,$3,$4,$5,$6,$7) id',[guest,'https://example.com','{"domain":"example.com"}',request,'a'.repeat(64),'b'.repeat(64),.75]);
 const previewId=(await preview()).rows[0].id;assert.equal((await preview()).rows[0].id,previewId);
 const previewExpiry=(await db.query('select created_at,expires_at from research_previews where id=$1',[previewId])).rows[0];
 assert.ok(Math.abs((new Date(previewExpiry.expires_at)-new Date(previewExpiry.created_at))/86400000-30)<.001);
 for(let n=0;n<3;n++){const request=n===0?previewRequest:(n===1?'77777777-7777-4777-8777-777777777777':'88888888-8888-4888-8888-888888888888');if(n)await preview(request);await db.query("update research_jobs set status='partial',summary=$2 where request_key=$1",[request,JSON.stringify({costsComplete:true,knownActualUsd:.1})]);}
 await assert.rejects(()=>preview('99999999-9999-4999-8999-999999999999'),/preview_ip_limit/);
 assert.equal((await db.query('select actual_usd from research_previews where id=$1',[previewId])).rows[0].actual_usd,.1);
 const previewJobId=(await db.query('select job_id from research_previews where id=$1',[previewId])).rows[0].job_id;
 await db.query("update research_previews set expires_at=now()-interval '1 day' where id=$1",[previewId]);
 assert.equal((await db.query('select research_purge_expired_preview($1) ok',[previewId])).rows[0].ok,true);
 assert.equal((await db.query('select research_purge_expired_preview($1) ok',[previewId])).rows[0].ok,false);
 assert.equal((await db.query('select count(*) n from research_jobs where id=$1',[previewJobId])).rows[0].n,0);
 assert.equal((await db.query('select count(*) n from research_previews')).rows[0].n,2);
 await db.exec(`set role authenticated;select set_config('request.jwt.claim.sub','${b}',false);`);assert.equal((await db.query('select * from research_jobs')).rows.length,0);assert.equal((await db.query('select * from research_uploads')).rows.length,0);for(const table of ['research_google_connections','research_plans','research_evidence'])assert.equal((await db.query('select * from '+table)).rows.length,0);await assert.rejects(()=>db.query('select research_heartbeat($1,$2)',[second,claim.lease_token]),/permission denied/);await assert.rejects(()=>db.query('select research_trial_grant($1,$2,now()+interval \'7 days\')',[b,'forged']),/permission denied/);await assert.rejects(()=>db.query('insert into research_admins(owner_id) values($1)',[b]),/permission denied/);await assert.rejects(()=>db.query('select * from research_previews'),/permission denied/);await db.exec('reset role');
 }finally{await db.close();}
});
test('Stripe webhook rejects invalid signatures before database work',async()=>{const oldKey=process.env.STRIPE_SECRET_KEY,oldSecret=process.env.STRIPE_RESEARCH_WEBHOOK_SECRET;process.env.STRIPE_SECRET_KEY='sk_test_unit';process.env.STRIPE_RESEARCH_WEBHOOK_SECRET='whsec_unit';try{const result=await webhook(new Request('https://seogeogo.netlify.app/api/app/stripe-webhook',{method:'POST',headers:{'stripe-signature':'invalid'},body:'{}'}));assert.equal(result.status,400);}finally{if(oldKey===undefined)delete process.env.STRIPE_SECRET_KEY;else process.env.STRIPE_SECRET_KEY=oldKey;if(oldSecret===undefined)delete process.env.STRIPE_RESEARCH_WEBHOOK_SECRET;else process.env.STRIPE_RESEARCH_WEBHOOK_SECRET=oldSecret;}});
