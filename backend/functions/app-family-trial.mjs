import {route,user,json,body} from '../app-runtime.mjs';
import {familyEnabled,digest,familyIdentity} from '../family-trial.mjs';
export default async req=>route(req,['POST'],async()=>{
 const {client,owner}=await user(req);
 if(!familyEnabled())return json({error:'New friends-and-family trial claims are closed.'},403);
 const input=await body(req,1024);
 if(!/^[a-f0-9]{64}$/.test(input.inviteToken||''))return json({error:'Open your original friends-and-family invitation link.'},400);
 const result=await client.rpc('research_ff_redeem',{p_owner:owner.id,p_token_hash:digest(input.inviteToken),p_identity_hash:familyIdentity(owner.email)});
 if(result.error){const code=result.error.message,messages={invite_unavailable:'This invitation is closed or expired.',invite_full:'This invitation has reached its 25-person limit.',trial_already_used:'A trial has already been used for this account or email.',subscription_exists:'Your account already has a subscription.',owner_already_unlimited:'Your owner account already has unlimited reports.'};return json({error:Object.entries(messages).find(([key])=>code.includes(key))?.[1]||'This invitation could not be redeemed. Contact the owner for help.'},409);}
 return json({...result.data,cardRequired:false,autoRenews:false});
});
export const config={path:'/api/app/family-trial'};
