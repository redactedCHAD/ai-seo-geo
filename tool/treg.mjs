import {tregRequest} from './treg-http.mjs';
import {explicitRefusalCost} from './provider-settlement.mjs';
import {fullSpecs} from './full-plan.mjs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {existsSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const execute=promisify(execFile);
const fallback=path.join(os.homedir(),'.local','bin',process.platform==='win32'?'treg.exe':'treg');
export const tregExecutable=()=>process.env.TREG_CLI||(existsSync(fallback)?fallback:'treg');
export const redact=value=>String(value||'').replace(/(?:sb_secret_|sk_test_|sk_live_|treg_|Bearer\s+)[A-Za-z0-9_.-]{12,}/g,'[REDACTED]').replace(/(X-Treg-Token\s*[:=]\s*)\S+/gi,'$1[REDACTED]');
export async function cli(args,timeout=180000){try{const r=await execute(tregExecutable(),args,{encoding:'utf8',timeout,maxBuffer:25e6,windowsHide:true});return {stdout:r.stdout,stderr:redact(r.stderr)};}catch(e){throw Object.assign(Error(redact(e.stderr||e.message).slice(0,3000)),{stdout:e.stdout||'',stderr:redact(e.stderr),code:e.code});}}
export async function connections(store){const r=await cli(['--json','connections','ls'],30000);const list=JSON.parse(r.stdout);store?.snapshot('treg-connections',list.map(x=>({id:x.id,provider:x.provider,health:x.health,resource_ref:x.resource_ref})));const output={gsc:[],ga4:[],errors:[],checkedAt:new Date().toISOString()};for(const provider of ['google-search-console','google-analytics']){
  const c=list.find(x=>x.provider===provider&&!x.needs_reconnect);if(!c)continue;try{const r=await cli(['--json','connections','resources',String(c.id)],45000);const data=JSON.parse(r.stdout);store?.snapshot(provider+'-resources',data);output[provider==='google-search-console'?'gsc':'ga4']=(data.resources||[]).map(x=>({id:x.id,label:x.label,connectionId:c.id}));}catch(e){output.errors.push({provider,error:e.message});}
 }return output;}
export async function catalog(id){let data;if(process.env.TREG_TOKEN){const response=await fetch('https://treg.to/catalog/endpoints/'+encodeURIComponent(id),{signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('Provider route unavailable: '+id);data=await response.json();}else{const r=await cli(['--json','catalog','get',id],30000);data=JSON.parse(r.stdout);}if(!data.endpoint||data.endpoint.platform_blocked||data.endpoint.status==='deprecated')throw Error('Provider route unavailable: '+id);return data;}
export function specs(config){const domain=new URL(config.url).hostname;const calls=[];const add=(source,endpoint,body,label,quantity=1,ceiling=null)=>calls.push({source,endpoint,body,label,quantity,ceiling});
 if(config.research.includes('authority')){add('moz','moz.web.url.metrics',{targets:[domain],distributions:false},'Moz authority metrics');add('serpstat','serpstat.google.domain.overview',{id:'1',method:'SerpstatDomainProcedure.getDomainsInfo',params:{domains:[domain],se:'g_us'}},'Domain keyword and traffic estimates');}
 if(config.research.includes('keywords')&&config.keywords.length)add('serpstat','serpstat.google.keywords.volume',{id:'1',method:'SerpstatKeywordProcedure.getKeywordsInfo',params:{keywords:config.keywords,se:'g_us',withIntents:true}},'Keyword demand',config.keywords.length);
 if(config.research.includes('serp')&&config.keywords.length)add('treg','treg.google.serp.organic',{q:config.keywords[0],country:'us',language:'en',limit:10},'One live Google result sample',1,.02);
 if(config.research.includes('performance'))for(const mobile of [true,false])add('dataforseo','dataforseo.x.on-page-lighthouse-live-json',[{url:config.url,for_mobile:mobile,categories:['performance','seo','accessibility']}],(mobile?'Mobile':'Desktop')+' Lighthouse');
 if(config.research.includes('answers'))for(const [endpoint,label,body] of [
 ['cloro.ai-search.chatgpt.scrape','ChatGPT',{prompt:config.prompt,country:'US',include:{markdown:true}}],
 ['cloro.ai-search.gemini.scrape','Gemini',{prompt:config.prompt,country:'US',include:{markdown:true}}],
 ['cloro.google.serp.ai_mode','Google AI Mode',{prompt:config.prompt,gl:'US',hl:'en',include:{markdown:true}}]
 ])add('cloro',endpoint,body,label+' answer sample');return calls;}
export async function quote(config){
 const calls=config.research.includes('full')?fullSpecs(config):specs(config),catalogues=new Map(),unavailable=[];
 for(const c of calls){try{if(!catalogues.has(c.endpoint))catalogues.set(c.endpoint,await catalog(c.endpoint));const doc=catalogues.get(c.endpoint),cost=doc.endpoint.cost;const unit=Number(cost?.usd_default??cost?.usd);if(!Number.isFinite(unit)||unit<0)throw Error('No published price');c.expected=Number((unit*c.quantity).toFixed(6));c.reserve=Number((c.ceiling??(unit===0?0:Math.max(unit,Number(cost.usd)||unit)*c.quantity*1.25+.0005)).toFixed(6));c.ceiling=c.reserve;c.priceCheckedAt=new Date().toISOString();c.catalog=doc;}catch(e){c.unavailable=e.message;unavailable.push({key:c.key,endpoint:c.endpoint,label:c.label,reason:e.message});}}
 const available=calls.filter(c=>!c.unavailable);return {calls:available,unavailable,totalExpected:Number(available.reduce((n,c)=>n+c.expected,0).toFixed(6)),totalReserved:Number(available.reduce((n,c)=>n+c.reserve,0).toFixed(6)),createdAt:new Date().toISOString(),expiresAt:new Date(Date.now()+5*60000).toISOString(),currency:'USD'};
}
export async function callTreg(store,run,source,endpoint,{body=null,query={},method=body?'POST':'GET',estimate=0,ceiling=null,timeout=90000}={}){
 const id=store.begin(run,source,endpoint,{method,body,query},estimate);store.event(run,'provider_started',{endpoint});await store.flush?.();
 let httpStatus=null;try{let data,raw,diagnostic='',actual=null,callId=null,headers={};
  if(process.env.TREG_TOKEN){
   const context=store.context||{},remaining=store.deadline?Math.min(timeout,store.deadline-Date.now()-30000):timeout;if(remaining<1000)throw Error('Collection time window reached; this call was not sent.');
   const r=await tregRequest('/call/'+endpoint,{...context,endUser:['gsc','ga4'].includes(source)?context.endUser:undefined,run,method,...(body?{body}:{}),query,ceiling,idempotencyKey:'seogeogo:'+run+':'+id,timeout:remaining});
   ({data,raw,headers,actual,callId}=r);httpStatus=r.status;if(actual===null)actual=explicitRefusalCost(endpoint,r.status,data);
   if(!r.ok){const code=String(data?.error||data?.detail?.error||r.headers['x-treg-error-code']||'provider_error');if(context.owner&&['insufficient_balance','platform_daily_cap_reached','funds_required','choose_org','tool_access_denied'].includes(code)){
    await store.retainPrivate?.(id,{status:r.status,endpoint,callId,bodyBase64:raw.toString('base64'),headers});raw=Buffer.from(JSON.stringify({error:'research_service_unavailable',message:'The research service could not complete this source. Your retained results are available.'}));
   }throw Object.assign(Error('Research source HTTP '+r.status+' ('+code+')'),{raw,headers,actual,callId});}
  }else{
   const args=['call',endpoint,'--method',method];if(body)args.push('--data',JSON.stringify(body));for(const [key,value]of Object.entries(query))args.push('--query',key+'='+value);if(ceiling!==null)args.push('--header','X-Treg-Route-Max-Cost: '+ceiling,'--header','X-Treg-Route-Waterfall: 0');const r=await cli(args,timeout);raw=r.stdout;diagnostic=r.stderr;data=JSON.parse(raw);actual=data?._treg?.charged_micro!==undefined?Number(data._treg.charged_micro)/1e6:null;
  }
  if(endpoint==='serpstat.google.domain.ranked_keywords'&&data?.error?.code===32017)data={id:data.id,result:{data:[]},coverageNote:'Provider returned no indexed keyword rows for this domain; this does not prove it never ranks.'};
  if(data?.error||data?.success===false||Number(data?.status_code)>=40000||data?.tasks?.some(x=>Number(x.status_code)>=40000))throw Object.assign(Error('Provider returned an error; inspect retained evidence'),{raw,headers,actual,callId,diagnostic});
  store.finish(id,{body:raw,httpStatus,headers,actual,callId,diagnostic});store.event(run,'provider_complete',{endpoint,evidenceId:id});return {id,data};
 }catch(e){store.finish(id,{body:e.raw||e.stdout||'',httpStatus,status:'failed',error:redact(e.message),headers:e.headers||{},actual:e.actual??null,callId:e.callId??null,diagnostic:e.diagnostic||e.stderr||null});store.event(run,'provider_failed',{endpoint,error:redact(e.message)});return {id,error:redact(e.message)};}finally{await store.flush?.();}
}
