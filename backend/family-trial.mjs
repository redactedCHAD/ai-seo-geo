import {createHash} from 'node:crypto';
import {betaTester} from './beta.mjs';
import {publicPaidIntake} from './public-intake.mjs';
import {check} from './app-runtime.mjs';
export const familyEnabled=()=>process.env.FF_TRIAL_ENABLED==='true';
export const digest=value=>createHash('sha256').update(value).digest('hex');
export function familyIdentity(email){let [name,domain]=String(email).trim().toLowerCase().split('@');if(['gmail.com','googlemail.com'].includes(domain)){name=name.split('+')[0].replaceAll('.','');domain='gmail.com';}return digest(name+'@'+domain);}
export async function familyTrial(client,owner){
 const row=check(await client.from('research_ff_redemptions').select('expires_at,grant_id').eq('owner_id',owner).maybeSingle());
 return row?{claimed:true,active:Date.parse(row.expires_at)>Date.now(),expiresAt:row.expires_at,cardRequired:false,autoRenews:false}:null;
}
export async function researchAccess(client,owner,admin=false){return admin||publicPaidIntake()||betaTester(owner.email)||!!(await familyTrial(client,owner.id))?.active;}
