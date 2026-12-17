import {test} from 'node:test';
import assert from 'node:assert/strict';
import {purgeExpiredPreviews} from '../backend/preview-retention.mjs';

test('guest retention is dry-run by default and removes only expired terminal preview objects',async()=>{
 const removed=[],calls=[];
 const previews=[{id:'preview',owner_id:'guest-owner',job_id:'guest-job',expires_at:'2026-01-01T00:00:00Z'}];
 const client={
  from:table=>table==='research_previews'?{select:()=>({lt:()=>({order:()=>({limit:async()=>({data:previews,error:null})})})})}:table==='research_jobs'?{select:()=>({eq:()=>({maybeSingle:async()=>({data:{id:'guest-job',owner_id:'guest-owner',origin:'guest-preview',status:'complete'},error:null})})})}:null,
  storage:{from:bucket=>({list:async prefix=>({data:bucket==='research-reports'&&prefix==='guest-owner/guest-job'?[{name:'lease',id:null}]:bucket==='research-reports'&&prefix==='guest-owner/guest-job/lease'?[{name:'report.html',id:'object'}]:bucket==='research-archive'&&prefix==='service-errors/guest-job'?[{name:'call.json.gz',id:'error-object'}]:[],error:null}),remove:async files=>{removed.push([bucket,...files]);return {data:files,error:null};}})},
  rpc:async(name,args)=>{calls.push([name,args]);return {data:true,error:null};}
 };
 assert.deepEqual(await purgeExpiredPreviews(client),{eligible:1,purged:0,objects:0,enabled:false});
 assert.deepEqual(removed,[]);
 assert.deepEqual(await purgeExpiredPreviews(client,{enabled:true}),{eligible:1,purged:1,objects:2,enabled:true});
 assert.deepEqual(removed,[['research-reports','guest-owner/guest-job/lease/report.html'],['research-archive','service-errors/guest-job/call.json.gz']]);
 assert.deepEqual(calls,[['research_purge_expired_preview',{p_preview:'preview'}]]);
});
