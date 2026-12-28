import {check} from './app-runtime.mjs';

export function operationalAlerts({jobs=[],evidence=[],stripeEvents=[],deletions=[],lifecycleEmails=[]},clock=Date.now()){
 const older=(date,minutes)=>date&&clock-Date.parse(date)>minutes*60000;
 const alerts=[];
 const queued=jobs.filter(j=>j.status==='queued'&&older(j.created_at,15)).length;
 const leases=jobs.filter(j=>j.status==='running'&&j.lease_until&&Date.parse(j.lease_until)<clock).length;
 const unsettled=evidence.filter(e=>e.cost_actual==null&&Number(e.cost_estimate)>0&&older(e.started_at,60)).length;
 const webhooks=stripeEvents.filter(e=>e.status==='failed'||e.status==='pending'&&older(e.created_at,15)).length;
 const failures=new Map();for(const row of evidence)if(row.status==='failed'&&clock-Date.parse(row.started_at)<86400000)failures.set(row.source,(failures.get(row.source)||0)+1);
 const repeated=[...failures].filter(([,count])=>count>=3);
 if(queued)alerts.push({kind:'queued',count:queued,label:'Reports queued over 15 minutes'});
 if(leases)alerts.push({kind:'lease',count:leases,label:'Expired worker leases'});
 if(unsettled)alerts.push({kind:'cost',count:unsettled,label:'Provider charges unresolved over an hour'});
 if(webhooks)alerts.push({kind:'webhook',count:webhooks,label:'Delayed or failed Stripe events'});
 for(const [source,count]of repeated)alerts.push({kind:'provider',source,count,label:`Repeated ${source} failures in 24 hours`});
 const blocked=deletions.filter(d=>d.status==='failed'||d.status==='running'&&older(d.started_at,60)||d.status==='queued'&&older(d.execute_after,1440)).length;
 if(blocked)alerts.push({kind:'deletion',count:blocked,label:'Research deletion requests need attention'});
 const emailFailures=lifecycleEmails.filter(e=>e.status!=='sent'&&(e.attempts>=5||older(e.created_at,1200)||e.status==='sending'&&e.lease_until&&Date.parse(e.lease_until)<clock)).length;
 if(emailFailures)alerts.push({kind:'lifecycle_email',count:emailFailures,label:'Lifecycle emails exhausted retries, aged out or lost a delivery lease'});
 return alerts;
}
export async function loadOperationalAlerts(client){
 const [jobs,evidence,stripeEvents,deletions,lifecycleEmails]=await Promise.all([
  client.from('research_jobs').select('status,created_at,lease_until').order('created_at',{ascending:false}).limit(500),
  client.from('research_evidence').select('source,status,cost_estimate,cost_actual,started_at').order('started_at',{ascending:false}).limit(2000),
  client.from('research_stripe_events').select('status,created_at').order('created_at',{ascending:false}).limit(500),
  client.from('research_deletion_requests').select('status,execute_after,started_at').in('status',['queued','running','failed']).limit(500),
  client.from('research_lifecycle_email').select('status,attempts,created_at,lease_until').in('status',['pending','sending']).limit(500)
 ]);
 return operationalAlerts({jobs:check(jobs),evidence:check(evidence),stripeEvents:check(stripeEvents),deletions:check(deletions),lifecycleEmails:check(lifecycleEmails)});
}
export async function sendOperationalAlert({apiKey,to,from='SEO GEO GO <seogeogo@seolittleton.com>',day=new Date().toISOString().slice(0,10),test=false,transport=fetch}){
 if(!apiKey||!to)throw Error('Operations email is not configured.');
 const result=await transport('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','Idempotency-Key':'seogeogo-'+(test?'ops-test-':'ops-')+day},body:JSON.stringify({from,to:[to],subject:test?'SEO GEO GO operations alert test':'SEO GEO GO operations need review',html:test?'<p>This is a test of SEO GEO GO owner operations alerts.</p>':'<p>One or more report, provider cost, or billing events need review.</p><p><a href="https://seogeogo.com/app/admin.html">Open the private owner control room</a></p>'}),signal:AbortSignal.timeout(10000)});
 if(!result.ok)throw Error('Operations alert email was not accepted (HTTP '+result.status+').');
 return (await result.json()).id||null;
}
