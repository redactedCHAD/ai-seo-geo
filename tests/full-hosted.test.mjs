import {test} from 'node:test';import assert from 'node:assert/strict';
import {mkdir,mkdtemp} from 'node:fs/promises';import path from 'node:path';
import {hostedConfig,fullSpecs,googleSpecs,windows} from '../tool/full-plan.mjs';
import {runFullAudit,parseNarrative,narrativeBody} from '../tool/full-pipeline.mjs';
import {Store} from '../tool/store.mjs';import {tregRequest} from '../tool/treg-http.mjs';
import {googleResources} from '../backend/google.mjs';import {aiAnswer} from '../tool/playbook.mjs';
import publicConfig from '../backend/functions/app-config.mjs';import {betaTester} from '../backend/beta.mjs';
const owner='11111111-1111-4111-8111-111111111111';
test('invited sandbox settings cannot accidentally advertise live checkout',async()=>{
 const names=['STRIPE_SECRET_KEY','APP_BILLING_ENABLED','LIVE_BILLING_ENABLED','RESEARCH_BETA_EMAILS'],saved=Object.fromEntries(names.map(k=>[k,process.env[k]]));
 try{process.env.STRIPE_SECRET_KEY='sk_live_unit';process.env.APP_BILLING_ENABLED='true';process.env.LIVE_BILLING_ENABLED='false';process.env.RESEARCH_BETA_EMAILS='owner@gmail.com';let config=await(await publicConfig()).json();assert.equal(config.billingEnabled,false);assert.equal(config.liveBillingEnabled,false);assert.equal(betaTester('owner+trial@gmail.com'),true);assert.equal(betaTester('other@gmail.com'),false);process.env.STRIPE_SECRET_KEY='sk_test_unit';config=await(await publicConfig()).json();assert.equal(config.billingEnabled,true);assert.equal(config.mode,'test');}
 finally{for(const key of names)if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];}
});
test('full plan covers all research providers and scopes geographic and Google inputs explicitly',()=>{
 const c=hostedConfig({url:'example.com',keywords:['plumbing'],competitors:['peer.example'],location:'Denver, Colorado',geo:{lat:39.7,lng:-105,placeId:'ChIJfixtureExample123'},outreachDomains:['publisher.example'],gsc:'sc-domain:example.com',ga4:'properties/123'}),calls=fullSpecs(c);
 for(const name of ['moz','serpstat','treg','dataforseo','cloro','seranking','crawl4ai','localfalcon','tomba','serper','gsc','ga4'])assert.ok(calls.some(x=>x.source===name),name);
 assert.equal(calls.filter(x=>x.grid).length,9);assert.deepEqual(new Set(calls.filter(x=>x.engine).map(x=>x.engine)),new Set(['ChatGPT','Gemini','Google AI Mode','Perplexity','Claude']));
 assert.ok(calls.filter(x=>x.source==='gsc').every(x=>x.endpoint.startsWith('google-search-console.')));assert.ok(calls.filter(x=>x.source==='ga4').every(x=>x.endpoint==='google-analytics.report'));
 const noGeo=fullSpecs(hostedConfig({url:'example.com',keywords:['plumbing']}));assert.equal(noGeo.filter(x=>x.grid||x.key==='local-pack').length,0);
 assert.throws(()=>hostedConfig({url:'example.com',keywords:[]}));assert.throws(()=>hostedConfig({url:'example.com',keywords:['x'],geo:{lat:99,lng:0,placeId:'ChIJfixtureExample123'}}));
 const w=windows(Date.parse('2026-12-14T12:00:00Z'));assert.equal((Date.parse(w.current.end)-Date.parse(w.current.start))/86400000+1,90);assert.equal((Date.parse(w.prior.end)-Date.parse(w.prior.start))/86400000+1,90);assert.equal(Date.parse(w.current.start)-Date.parse(w.prior.end),86400000);
 assert.ok(googleSpecs(c,['https://example.com/a']).some(x=>x.key==='gsc-current-total'&&!x.body.dimensions));
});
test('customer Google discovery always carries the end-user scope and never falls back to team data',async()=>{
 const before=globalThis.fetch,key=process.env.TREG_TOKEN,requests=[],stored=[];process.env.TREG_TOKEN='unit_test_server_token';
 globalThis.fetch=async(url,options)=>{requests.push({url:String(url),headers:options.headers});return new Response(JSON.stringify({detail:{error:'end_users_disabled'}}),{status:403});};
 const db={from:()=>({select:()=>({eq:async()=>({data:[],error:null})}),upsert:async value=>{stored.push(value);return {data:null,error:null};}}),storage:{from:()=>({upload:async()=>({data:{},error:null})})}};
 try{const resources=await googleResources(db,owner,{refresh:true});assert.equal(resources.gsc.status,'awaiting_activation');assert.equal(resources.ga4.status,'awaiting_activation');assert.equal(requests.length,2);for(const r of requests){assert.equal(r.headers['X-Treg-End-User'],'seogeogo-'+owner);assert.ok(r.headers['X-Treg-Meta'].includes('customer='+owner));}assert.ok(stored.every(x=>x.owner_id===owner));await assert.rejects(()=>tregRequest('/call/example',{owner:'someone@example.com'}),/attribution/);assert.equal(requests.length,2);
 }finally{globalThis.fetch=before;if(key===undefined)delete process.env.TREG_TOKEN;else process.env.TREG_TOKEN=key;}
});
test('failed engine evidence stays unknown and narrative references cannot invent evidence',()=>{
 const answer=aiAnswer({engine:'ChatGPT',question:'Question',result:{id:'x',error:'Timeout'}},{url:'https://example.com',brand:'Example'});assert.equal(answer.named,null);assert.equal(answer.cited,null);
 const data={tasks:[{result:[{items:[{sections:[{text:JSON.stringify({summary:'Draft',priorities:[{title:'Invented',detail:'No source',evidenceIds:['not-real']}],draft:{copy:'[NEED] verify facts'}})}]}]}]}]};
 const parsed=parseNarrative(data,new Set(['real']));assert.equal(parsed.priorities.length,0);assert.equal(parsed.draft.copy,'[NEED] verify facts');
 const interrupted=aiAnswer({engine:'Claude',question:'Question',result:{id:'partial',data:{tasks:[{result:[{items:[{type:'message',sections:[{type:'text',text:'I will search.'}]},{type:'reasoning',sections:[{text:'This part of the response was interrupted before it finished.'}]}]}]}]}}},{url:'https://example.com',brand:'Example'});assert.equal(interrupted.status,'partial');assert.equal(interrupted.named,null);assert.equal(interrupted.cited,null);assert.equal(interrupted.text,'I will search.');
});
test('draft requests fit provider limits and exclude private Google evidence',()=>{
 const config=hostedConfig({url:'example.com',brand:'   ',description:'Business description '.repeat(60),keywords:['plumbing']});assert.equal(config.brand,'example.com');
 const request=narrativeBody(config,{pages:[{url:config.url,title:'Page',description:'Public page',evidenceId:'public-page'}]},[{key:'authority',source:'moz',label:'Authority',result:{id:'public-authority',data:{results:[{root_domain:'example.com',domain_authority:12}]}}},{key:'gsc-current-total',source:'gsc',label:'Private',result:{id:'private-id',data:{secret:'PRIVATE_GOOGLE_MARKER'}}}])[0];
 assert.ok(request.message_chain.length<=10);assert.ok(request.message_chain.every(x=>Array.from(x.message).length<=500));assert.ok(request.user_prompt.length<=500);assert.ok(request.system_message.length<=500);assert.ok(!JSON.stringify(request).includes('PRIVATE_GOOGLE_MARKER'));assert.ok(!JSON.stringify(request).includes('private-id'));for(let n=0;n<request.message_chain.length;n++)assert.equal(request.message_chain[n].role,n%2?'ai':'user');
 for(const call of fullSpecs(config).filter(x=>x.key.startsWith('lighthouse-')))assert.ok(call.body[0].categories.includes('best_practices'));
});
test('hosted transport refuses unrelated tools and management routes before any request',async()=>{
 const before=globalThis.fetch,key=process.env.TREG_TOKEN;let sent=0;process.env.TREG_TOKEN='unit_test_server_token';globalThis.fetch=async()=>{sent++;throw Error('Unexpected outbound request');};
 try{for(const route of ['/call/x/tweets','/call/dataforseo/arbitrary-write','/orgs/18124/settings','//example.com'])await assert.rejects(()=>tregRequest(route,{owner}));await assert.rejects(()=>tregRequest('/call/moz.web.url.metrics',{owner,method:'DELETE'}));assert.equal(sent,0);}
 finally{globalThis.fetch=before;if(key===undefined)delete process.env.TREG_TOKEN;else process.env.TREG_TOKEN=key;}
});
test('full execution generates the twelve-step dashboard data and complete handoff without live calls',async()=>{
 const base=path.resolve('.local/test-workspaces');await mkdir(base,{recursive:true});const store=new Store(await mkdtemp(path.join(base,'full-'))),config=hostedConfig({url:'example.com',brand:'Example',keywords:['plumbing'],synthesis:false}),id=store.create(config,'test');
 const calls=fullSpecs(config).map(x=>({...x,expected:0,reserve:0,ceiling:0}));let called=0;
 try{await runFullAudit(store,id,{calls,totalExpected:0,totalReserved:0,unavailable:[],createdAt:new Date().toISOString()},{collectBase:async(s,run)=>{const evidence=s.begin(run,'website','https://example.com');s.finish(evidence,{body:'<h1>Example</h1>'});s.update(run,'complete',{pages:[{url:'https://example.com/',title:'Example',wordCount:20,h1:['Example'],links:[],evidenceId:evidence}],pageCount:1,totals:{},collectionIssues:[]});},call:async(s,run,source,endpoint,options)=>{called++;const evidence=s.begin(run,source,endpoint,options);let data={};if(endpoint.startsWith('cloro.'))data={result:{text:'Example <script>untrusted()</script>',sources:[{url:'https://example.com/'}]}};if(endpoint==='moz.web.url.metrics')data={results:[{root_domain:'example.com',domain_authority:10,page_authority:12,root_domains_to_root_domain:4}]};s.finish(evidence,{body:data,actual:0});return {id:evidence,data};}});
 const run=store.run(id);assert.equal(called,calls.length);assert.equal(run.summary.insights.playbook.length,12);assert.equal(run.summary.insights.answers.length,5);const md=Buffer.from(store.latestArtifact(id,'markdown').body).toString();for(let n=1;n<=12;n++)assert.ok(md.includes('## Step '+n+':'));const html=Buffer.from(store.latestArtifact(id,'report').body).toString();assert.ok(html.includes('STEP 12'));assert.ok(html.includes('Your next move, backed by data.'));assert.ok(html.includes('business-report'));assert.ok(html.includes('data:font/woff2;base64,'));assert.ok(md.includes('## Optional Google evidence'));assert.ok(html.includes('&lt;script&gt;untrusted()&lt;/script&gt;'));assert.ok(!html.includes('<script>untrusted()'));
 }finally{store.close();}
});
