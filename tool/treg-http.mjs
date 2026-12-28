/** Server-only transport. Customer identity comes from authenticated backend context. */
const AUDIT_ENDPOINTS=new Set([
 'moz.web.url.metrics','serpstat.google.domain.overview','serpstat.web.backlinks.summary','serpstat.google.keywords.ideas','serpstat.google.keywords.volume',
 'treg.google.serp.organic','serpstat.google.domain.ranked_keywords','dataforseo.google.domain.ranked_keywords','dataforseo.x.on-page-lighthouse-live-json',
 'cloro.ai-search.chatgpt.scrape','cloro.ai-search.gemini.scrape','cloro.google.serp.ai_mode','dataforseo.x.ai-optimization-perplexity-llm-responses-live','dataforseo.x.ai-optimization-claude-llm-responses-live',
 'dataforseo.x.backlinks-domain-intersection-live','seranking.web.linking_domains.list','seranking.web.anchors.list','crawl4ai.meta-ads.library.advertiser',
 'serper.google.serp.videos','serper.google.serp.places','serper.google.serp.reviews','tomba.companies.emails.list','localfalcon.google.maps.rank',
 'google-search-console.performance','google-search-console.url_inspection','google-search-console.sitemaps','google-search-console.sites',
 'google-analytics.report','google-analytics.x.analyticsadmin-accountsummaries-list'
]);
export async function tregRequest(route,{owner,run,endUser,admin=false,method='GET',body,query={},ceiling,idempotencyKey,timeout=30000}={}){
 if(!process.env.TREG_TOKEN)throw Object.assign(Error('Hosted research credentials are not configured.'),{status:503});
 if(!route.startsWith('/')||route.startsWith('//'))throw Error('Invalid research API route');
 const url=new URL('https://treg.to'+route);for(const [key,value]of Object.entries(query))if(value!==undefined&&value!==null)url.searchParams.set(key,String(value));
 const headers={'X-Treg-Token':admin?(process.env.TREG_ADMIN_TOKEN||process.env.TREG_TOKEN):process.env.TREG_TOKEN,'Content-Type':'application/json'};
 const tags=['product=seogeogo',...(owner?['customer='+owner]:[]),...(run?['run='+run]:[])];
 if(tags.some(x=>!/^[a-z_]+=[A-Za-z0-9_.:-]{1,128}$/.test(x)))throw Error('Invalid internal research attribution');
 if(route.startsWith('/call/')&&!AUDIT_ENDPOINTS.has(route.slice(6)))throw Error('Research endpoint is not allowed by this product.');
 if(!route.startsWith('/call/')&&!/^\/end-users\/seogeogo-[a-f0-9-]{36}\/connect$/.test(route))throw Error('Research API route is not allowed by this product.');
 if(!['GET','POST'].includes(method))throw Error('Research only supports read-source requests.');
 headers['X-Treg-Meta']=tags.join(', ');if(endUser)headers['X-Treg-End-User']=endUser;
 if(ceiling!==undefined&&ceiling!==null){headers['X-Treg-Route-Max-Cost']=String(ceiling);headers['X-Treg-Route-Waterfall']='0';}
 if(idempotencyKey)headers['Idempotency-Key']=idempotencyKey;
 const response=await fetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(timeout)});
 const raw=Buffer.from(await response.arrayBuffer());let data;try{data=JSON.parse(raw.toString('utf8'));}catch{data={text:raw.toString('utf8')};}
 return {ok:response.ok,status:response.status,data,raw,headers:Object.fromEntries([...response.headers].filter(([key])=>!['authorization','set-cookie','x-api-key'].includes(key))),callId:response.headers.get('x-treg-call-id'),actual:response.headers.has('x-treg-cost-micro')?Number(response.headers.get('x-treg-cost-micro'))/1e6:null};
}
export const externalUser=owner=>'seogeogo-'+owner;
