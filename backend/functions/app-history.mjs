import {route,user,json,check} from '../app-runtime.mjs';
const uuid=value=>/^[a-f0-9-]{36}$/.test(value||'');
const formConfig=c=>Object.fromEntries(['url','brand','description','keywords','prompts','location','competitors','geo','outreachDomains','synthesis'].filter(k=>c?.[k]!==undefined).map(k=>[k,c[k]]));
export default async req=>route(req,['GET'],async()=>{
 const {client,owner}=await user(req),query=new URL(req.url).searchParams,id=query.get('id'),siteId=query.get('site');
 if(!uuid(id)&&!uuid(siteId))return json({error:'Choose a site or report.'},400);
 let selected=null,resolved=siteId;if(uuid(id)){selected=check(await client.from('research_jobs').select('id,site_id,config').eq('owner_id',owner.id).eq('id',id).maybeSingle());if(!selected)return json({error:'Report not found.'},404);resolved=selected.site_id;}
 const site=check(await client.from('research_sites').select('id,url,domain,label').eq('owner_id',owner.id).eq('id',resolved).maybeSingle());if(!site)return json({error:'Site not found.'},404);
 const jobs=check(await client.from('research_jobs').select('id,status,error,credit_refunded,report_version:summary->>version,created_at,updated_at').eq('owner_id',owner.id).eq('site_id',site.id).order('created_at',{ascending:false}).limit(100));
 const snapshots=jobs.filter(x=>['complete','partial'].includes(x.status)||(x.status==='failed'&&x.report_version==='2')),latest=snapshots.find(x=>x.status!=='failed');
 if(!selected&&latest)selected=check(await client.from('research_jobs').select('id,config').eq('owner_id',owner.id).eq('id',latest.id).single());
 return json({site,snapshots,latestId:latest?.id||null,active:jobs.filter(x=>['queued','running'].includes(x.status)),recentFailure:jobs[0]?.status==='failed'?jobs[0]:null,config:formConfig(selected?.config)});
});
export const config={path:'/api/app/history'};
