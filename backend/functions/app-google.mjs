import {isAdmin} from '../admin.mjs';
import {researchAccess} from '../family-trial.mjs';
import {route,user,json,body} from '../app-runtime.mjs';import {googleResources,connectGoogle} from '../google.mjs';
export default async req=>route(req,['GET','POST'],async()=>{
 const {client,owner}=await user(req);const admin=await isAdmin(client,owner.id);if(!await researchAccess(client,owner,admin))return json({error:'Google connection testing is limited to invited accounts.'},403);if(!process.env.TREG_TOKEN)return json({error:'Hosted Google connections are not configured yet.'},503);
 if(req.method==='GET')return json(await googleResources(client,owner.id));
 const input=await body(req);if(input.action==='refresh')return json(await googleResources(client,owner.id,{refresh:true}));
 if(input.action==='connect')return json(await connectGoogle(owner.id,input.provider,{admin}));
 return json({error:'Choose connect or refresh.'},400);
});
export const config={path:'/api/app/google'};
