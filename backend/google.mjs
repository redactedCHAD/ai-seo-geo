import {isAdmin} from './admin.mjs';
import {randomUUID,createHash} from 'node:crypto';import {gzipSync} from 'node:zlib';
import {tregRequest,externalUser} from '../tool/treg-http.mjs';
import {check} from './app-runtime.mjs';
const providers={gsc:'google-search-console',ga4:'google-analytics'};
const resourceRoute={gsc:'google-search-console.sites',ga4:'google-analytics.x.analyticsadmin-accountsummaries-list'};
function stateFor(response){
 const error=JSON.stringify(response.data?.detail||response.data?.error||'');
 if(/end.user.*disabled|managed.auth.*disabled|not.enabled/i.test(error))return {status:'awaiting_activation',code:'managed_auth_disabled'};
 if([401,403,404].includes(response.status))return {status:'not_connected',code:'connect_required'};
 return {status:'unavailable',code:'provider_unavailable'};
}
export async function googleResources(client,owner,{refresh=false}={}){
 const saved=check(await client.from('research_google_connections').select('provider,status,resources,error_code,checked_at').eq('owner_id',owner));
 if(!refresh&&saved.length===2&&saved.every(x=>Date.now()-Date.parse(x.checked_at)<300000))return Object.fromEntries(saved.map(x=>[x.provider,x]));
 const output={},admin=await isAdmin(client,owner);
 for(const kind of ['gsc','ga4']){
  const collected=[],resources=[];let pageToken,problem=null;
  for(let page=0;page<(kind==='ga4'?5:1);page++){
   const response=await tregRequest('/call/'+resourceRoute[kind],{owner,admin,endUser:externalUser(owner),ceiling:0,query:kind==='ga4'?{pageSize:200,pageToken}:{}});
   collected.push({status:response.status,callId:response.callId,headers:response.headers,bodyBase64:response.raw.toString('base64')});
   if(!response.ok){problem=stateFor(response);break;}
   if(kind==='gsc')resources.push(...(response.data.siteEntry||[]).filter(x=>x.permissionLevel!=='siteUnverifiedUser').map(x=>({id:x.siteUrl,label:x.siteUrl,permission:x.permissionLevel})));
   else for(const account of response.data.accountSummaries||[])for(const property of account.propertySummaries||[])resources.push({id:property.property,label:property.displayName||property.property,account:account.displayName||''});
   pageToken=response.data.nextPageToken;if(!pageToken)break;
  }
  const raw=Buffer.from(JSON.stringify({provider:kind,collected})),digest=createHash('sha256').update(raw).digest('hex'),snapshotPath=`${owner}/integrations/${kind}/${digest}.json.gz`;
  const upload=await client.storage.from('research-reports').upload(snapshotPath,gzipSync(raw),{contentType:'application/gzip',upsert:false});if(upload.error&&!/duplicate|already exists/i.test(upload.error.message))throw Error(upload.error.message);
  const value={owner_id:owner,provider:kind,status:problem?.status||'connected',error_code:problem?.code||null,resources,snapshot_path:snapshotPath,checked_at:new Date().toISOString()};
  check(await client.from('research_google_connections').upsert(value,{onConflict:'owner_id,provider'}));output[kind]={provider:kind,status:value.status,error_code:value.error_code,resources,checked_at:value.checked_at};
 }
 return output;
}
export async function connectGoogle(owner,kind,{admin=false}={}){
 if(!providers[kind])throw Object.assign(Error('Choose Search Console or Analytics.'),{status:400});
 const response=await tregRequest('/end-users/'+externalUser(owner)+'/connect',{owner,admin,method:'POST',body:{provider:providers[kind],return_url:process.env.APP_ORIGIN+'/app/?google=returned',label:'SEO GEO GO'},idempotencyKey:'seogeogo-connect-'+randomUUID()});
 if(!response.ok){const state=stateFor(response);throw Object.assign(Error(state.status==='awaiting_activation'?'Google connection setup is awaiting Treg Managed Auth activation. CSV uploads remain available.':'Google connection could not start. Try again shortly.'),{status:503});}
 const url=new URL(response.data.consent_url);if(url.protocol!=='https:'||url.hostname!=='treg.to')throw Error('Unexpected consent destination');
 return {url:url.href,expiresIn:response.data.expires_in_seconds};
}
