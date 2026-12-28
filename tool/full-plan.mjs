import {normalizeUrl} from './inputs.mjs';
export const PLAYBOOK=[
 ['baseline','Search performance and attribution'],['technical','Indexation and site health'],
 ['keywords','Keyword demand and competitor gaps'],['authority','Authority and backlink opportunities'],
 ['visibility','AI answers and local visibility'],['brief','Evidence-backed content brief'],
 ['draft','Draft outline and fact checks'],['refresh','Content decay and refresh priorities'],
 ['links','Internal links and Pathworthy handoff'],['distribution','Distribution and advertising'],
 ['community','Community and video research'],['outreach','Outreach shortlist and developer handoff']
];
const strings=(value,max,length)=>[...new Set((Array.isArray(value)?value:[]).map(x=>String(x).trim()).filter(Boolean))].slice(0,max).map(x=>x.slice(0,length));
export function hostedConfig(input){
 const url=normalizeUrl(String(input.url||''));
 const keywords=strings(input.keywords,5,120);if(!keywords.length)throw Error('Add at least one service or topic keyword for the research.');
 const location=String(input.location||'').trim().slice(0,120),brand=String(input.brand||'').trim().slice(0,120)||new URL(url).hostname;
 const competitors=strings(input.competitors,3,200).map(x=>new URL(normalizeUrl(x)).hostname).filter(x=>x!==new URL(url).hostname);
 const outreachDomains=strings(input.outreachDomains,2,200).map(x=>new URL(normalizeUrl(x)).hostname);
 const prompts=strings(input.prompts,3,500);if(!prompts.length)prompts.push(`Which companies provide ${keywords[0]}${location?' in '+location:''}?`);
 let geo=null;if(input.geo){const {lat,lng}=input.geo,placeId=String(input.geo.placeId||'').trim();if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>85||Math.abs(lng)>180||!/^ChI[A-Za-z0-9_-]{8,200}$/.test(placeId))throw Error('The geo-grid needs valid coordinates and a Google Place ID.');geo={lat,lng,placeId};}
 return {url,brand,description:String(input.description||'').trim().slice(0,1200),keywords,prompts,prompt:prompts[0],competitors,outreachDomains,location,geo,synthesis:input.synthesis!==false,country:'US',language:'en',maxPages:25,budget:Math.min(Number(process.env.RESEARCH_MAX_SPEND_USD)||1,2),research:['full'],gsc:input.gsc||null,ga4:input.ga4||null,uploads:input.uploads||[],pipelineVersion:2};
}
export function fullSpecs(c){
 const domain=new URL(c.url).hostname,peers=[domain,...c.competitors],calls=[];
 const add=(key,step,source,endpoint,body,label,options={})=>calls.push({key,step,source,endpoint,body,label,method:body?'POST':'GET',quantity:1,...options});
 add('authority',4,'moz','moz.web.url.metrics',{targets:peers,distributions:false},'Authority benchmark',{quantity:peers.length});
 add('domain-overview',3,'serpstat','serpstat.google.domain.overview',{id:'1',method:'SerpstatDomainProcedure.getDomainsInfo',params:{domains:peers,se:'g_us'}},'Domain keyword and traffic estimates',{quantity:peers.length});
 add('backlink-summary',4,'serpstat','serpstat.web.backlinks.summary',{id:'1',method:'SerpstatBacklinksProcedure.getSummaryV2',params:{query:domain,searchType:'domain'}},'Backlink summary');
 add('keyword-ideas',3,'serpstat','serpstat.google.keywords.ideas',{id:'1',method:'SerpstatKeywordProcedure.getRelatedKeywords',params:{keyword:c.keywords[0],se:'g_us',size:15,page:1,withIntents:true}},'Related keyword ideas',{quantity:15});
 add('keyword-volume',3,'serpstat','serpstat.google.keywords.volume',{id:'1',method:'SerpstatKeywordProcedure.getKeywordsInfo',params:{keywords:c.keywords,se:'g_us',withIntents:true}},'Keyword demand',{quantity:c.keywords.length});
 for(const [i,q]of c.keywords.slice(0,3).entries())add('serp-'+i,3,'treg','treg.google.serp.organic',{q,country:'us',language:'en',limit:10},'Google results: '+q,{ceiling:.02});
 for(const [i,target]of peers.entries())add('ranked-'+i,3,'serpstat','serpstat.google.domain.ranked_keywords',{id:'1',method:'SerpstatDomainProcedure.getDomainKeywords',params:{domain:target,se:'g_us',size:20,page:1,withIntents:true,sort:{region_queries_count:'desc'}}},'Ranking keywords (Serpstat): '+target,{quantity:20});
 for(const mobile of [true,false])add('lighthouse-'+mobile,2,'dataforseo','dataforseo.x.on-page-lighthouse-live-json',[{url:c.url,for_mobile:mobile,categories:['performance','accessibility','best_practices','seo']}],(mobile?'Mobile':'Desktop')+' Lighthouse');
 for(const [i,prompt]of c.prompts.entries()){
  add('chatgpt-'+i,5,'cloro','cloro.ai-search.chatgpt.scrape',{prompt,country:'US',include:{markdown:true}},'ChatGPT · question '+(i+1),{question:prompt,engine:'ChatGPT'});
  add('gemini-'+i,5,'cloro','cloro.ai-search.gemini.scrape',{prompt,country:'US',include:{markdown:true}},'Gemini · question '+(i+1),{question:prompt,engine:'Gemini'});
  add('aimode-'+i,5,'cloro','cloro.google.serp.ai_mode',{prompt,gl:'US',hl:'en',include:{markdown:true}},'Google AI Mode · question '+(i+1),{question:prompt,engine:'Google AI Mode'});
  add('perplexity-'+i,5,'dataforseo','dataforseo.x.ai-optimization-perplexity-llm-responses-live',[{user_prompt:prompt,model_name:'sonar',max_output_tokens:450,web_search_country_iso_code:'US'}],'Perplexity · question '+(i+1),{question:prompt,engine:'Perplexity',ceiling:.04});
  add('claude-'+i,5,'dataforseo','dataforseo.x.ai-optimization-claude-llm-responses-live',[{user_prompt:prompt,model_name:'claude-sonnet-5-5',max_output_tokens:1500,web_search:true,force_web_search:true,web_search_country_iso_code:'US',...(c.location?{web_search_city:c.location}:{})}],'Claude · question '+(i+1),{question:prompt,engine:'Claude',ceiling:.12});
 }
 if(c.competitors.length)add('intersect',4,'dataforseo','dataforseo.x.backlinks-domain-intersection-live',[{targets:Object.fromEntries(c.competitors.map((x,i)=>[String(i+1),x])),exclude_targets:[domain],include_subdomains:true,exclude_internal_backlinks:true,intersection_mode:'partial',limit:15,order_by:['1.rank,desc']}],'Competitor backlink intersection');
 add('referring-domains',4,'seranking','seranking.web.linking_domains.list',null,'Referring domains',{query:{target:domain,mode:'domain',limit:15},quantity:15});
 add('anchors',4,'seranking','seranking.web.anchors.list',null,'Anchor text distribution',{query:{target:domain,mode:'domain',limit:15},quantity:15});
 add('advertising',10,'crawl4ai','crawl4ai.meta-ads.library.advertiser',{page:c.competitors[0]||domain,active_status:'active',country:'US',limit:5},'Advertiser library sample');
 add('videos',11,'serper','serper.google.serp.videos',{q:c.keywords[0],gl:'us',hl:'en'},'Relevant video results');
 add('community',11,'treg','treg.google.serp.organic',{q:'site:reddit.com '+c.keywords[0],country:'us',language:'en',limit:5},'Community discussion results',{ceiling:.02});
 for(const [i,target]of c.outreachDomains.entries())add('contacts-'+i,12,'tomba','tomba.companies.emails.list',null,'Published contacts: '+target,{query:{domain:target,limit:10}});
 if(c.autoOutreach&&!c.outreachDomains.length)add('contacts-auto',12,'tomba','tomba.companies.emails.list',null,'Published contacts from a cited source',{query:{domain:'pending.example',limit:10},deferred:{kind:'contact'}});
 if(c.location){
  add('local-pack',5,'serper','serper.google.serp.places',{q:c.keywords[0],location:c.location,gl:'us',hl:'en'},'Local pack sample');
  for(let i=0;i<2;i++)add('reviews-'+i,5,'serper','serper.google.serp.reviews',{cid:'$local-cid-'+i,gl:'us',hl:'en',sortBy:'mostRelevant'},'Local listing review sample '+(i+1),{deferred:{kind:'review',index:i}});
 }
 if(c.geo){for(let row=0;row<3;row++)for(let col=0;col<3;col++){
  const lat=c.geo.lat+(1-row)*.015,lng=c.geo.lng+(col-1)*.015/Math.max(.2,Math.cos(c.geo.lat*Math.PI/180));
  add(`grid-${row}-${col}`,5,'localfalcon','localfalcon.google.maps.rank',null,`Maps grid ${row+1},${col+1}`,{query:{lat,lng,keyword:c.keywords[0],place_id:c.geo.placeId,zoom:13},grid:{row,col,lat,lng}});
 }}
 if(c.synthesis)add('synthesis',6,'dataforseo','dataforseo.x.ai-optimization-claude-llm-responses-live',[{user_prompt:'Create an evidence-backed report narrative.',model_name:'claude-sonnet-5-5',max_output_tokens:1800,web_search:false}],'Report narrative and draft copy',{ceiling:.12,deferred:{kind:'synthesis'}});
 calls.push(...googleSpecs(c,[c.url]));return calls;
}
export function windows(clock=Date.now()){
 const day=86400000,end=new Date(clock-3*day),start=new Date(end-89*day),priorEnd=new Date(start-day),priorStart=new Date(priorEnd-89*day);
 const date=d=>d.toISOString().slice(0,10);return {current:{start:date(start),end:date(end)},prior:{start:date(priorStart),end:date(priorEnd)}};
}
export function googleSpecs(c,pages){
 const result=[],range=windows(),add=(key,step,source,endpoint,body,label,query={},extra={})=>result.push({key,step,source,endpoint,body,label,query,method:body?'POST':'GET',quantity:1,expected:0,reserve:0,ceiling:0,...extra});
 if(c.gsc){
  for(const [period,dimensions]of [['current',[]],['current',['date']],['current',['query']],['current',['page']],['current',['query','page']],['prior',[]],['prior',['page']],['prior',['query']]]){
   const window=range[period];add('gsc-'+period+'-'+(dimensions.join('-')||'total'),period==='prior'?8:1,'gsc','google-search-console.performance',{startDate:window.start,endDate:window.end,...(dimensions.length?{dimensions}:{}),rowLimit:1000},'Search Console '+period+' '+(dimensions.join('/')||'property total'),{siteUrl:c.gsc},{dimensions,period,window});
  }
  add('gsc-sitemaps',2,'gsc','google-search-console.sitemaps',null,'Submitted sitemaps',{siteUrl:c.gsc});
  for(const [i,url]of pages.slice(0,3).entries())add('gsc-inspect-'+i,2,'gsc','google-search-console.url_inspection',{inspectionUrl:url,siteUrl:c.gsc,languageCode:'en-US'},'Google index inspection '+(i+1));
 }
 if(c.ga4){const window=range.current,metrics=['sessions','activeUsers','screenPageViews','engagementRate'].map(name=>({name}));for(const [name,dimension]of [['total',null],['channels','sessionDefaultChannelGroup'],['referrals','sessionSourceMedium'],['pages','pagePathPlusQueryString']])add('ga4-'+name,1,'ga4','google-analytics.report',{dateRanges:[{startDate:window.start,endDate:window.end}],metrics,...(dimension?{dimensions:[{name:dimension}]}:{}),limit:1000,...(name==='referrals'?{dimensionFilter:{filter:{fieldName:'sessionSourceMedium',stringFilter:{matchType:'PARTIAL_REGEXP',value:'chatgpt|perplexity|claude|gemini|copilot|openai',caseSensitive:false}}}}:{})},'Analytics '+name,{property_id:c.ga4.replace(/^properties\//,'')},{window,dimension});}
 return result;
}
export function coverageNotes(c){return [
 ...(!c.gsc?[{area:'Google Search Console',reason:c.uploadKinds?.includes('gsc')?'Using your uploaded export with its original dimensions and scope. Live inspection, sitemaps and prior-period comparison require OAuth.':'Connect a matching property or upload a GSC export. Live inspection, sitemaps and prior-period comparison require OAuth.'}]:[]),
 ...(!c.ga4?[{area:'Google Analytics',reason:c.uploadKinds?.includes('ga4')?'Using your uploaded export with its original dimensions and scope.':'Connect a property or upload a GA4 export.'}]:[]),
 ...(!c.competitors.length?[{area:'Competitor intersection',reason:'Add up to three peer domains to compare ranking keywords and shared backlinks.'}]:[]),
 ...(!c.location?[{area:'Local pack and reviews',reason:'A city/service area is required; a business domain does not reliably establish geography.'}]:[]),
 ...(!c.geo?[{area:'3×3 geo-grid',reason:'Supply the target business Google Place ID and explicit center coordinates.'}]:[]),
 ...(!c.outreachDomains.length?[{area:'Outreach contacts',reason:'Add target publication domains. Contacts are researched only; no messages are sent.'}]:[]),
 {area:'Google Business Profile',reason:'Separate provider approval/connection is required. GSC/GA4 consent does not grant Business Profile access.'}
];}
