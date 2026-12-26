import {isAdmin} from '../admin.mjs';
import {route,user,json,body,check} from '../app-runtime.mjs';import {researchAccess} from '../family-trial.mjs';
import {hostedConfig,coverageNotes} from '../../tool/full-plan.mjs';import {quote} from '../../tool/treg.mjs';import {validateSources} from '../research-inputs.mjs';
export default async req=>route(req,['POST'],async()=>{
 const {client,owner}=await user(req);const admin=await isAdmin(client,owner.id);if(!await researchAccess(client,owner,admin))return json({error:'Full audit testing is currently limited to invited accounts.'},403);
 if(process.env.HOSTED_RESEARCH_ENABLED!=='true'||!process.env.TREG_TOKEN)return json({error:'Hosted research is not available yet.'},503);
 const input=await body(req);let config;try{config=hostedConfig(input);}catch(e){return json({error:e.message},400);}
 await validateSources(client,owner.id,config,input);const plan=await quote(config);
 if(!admin)config.budget=Math.min(config.budget,1);if(admin)config.budget=Math.max(.01,plan.totalReserved);if(!admin&&plan.totalReserved>config.budget)return json({error:'This selection exceeds the beta research allowance. Use fewer buyer questions or peer domains.'},422);
 if(!plan.calls.some(x=>x.engine))return json({error:'AI research providers are unavailable. No report credit has been used.'},503);
 const record=check(await client.from('research_plans').insert({owner_id:owner.id,config,quote:plan,expires_at:plan.expiresAt}).select('id').single());
 return json({id:record.id,expiresAt:plan.expiresAt,config:{url:config.url,brand:config.brand,keywords:config.keywords,prompts:config.prompts,location:config.location,competitors:config.competitors},callCount:plan.calls.length,expectedUsd:plan.totalExpected,reservedUsd:plan.totalReserved,coverageNotes:coverageNotes(config),unavailable:plan.unavailable,calls:plan.calls.map(x=>({key:x.key,label:x.label,endpoint:x.endpoint,expectedUsd:x.expected,reservedUsd:x.reserve,step:x.step}))});
});
export const config={path:'/api/app/plan'};
