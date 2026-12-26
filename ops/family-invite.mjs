// Operator-only. Store the invitation privately; never publish its token in Git.
import fs from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {digest} from '../backend/family-trial.mjs';
if(new URL(process.env.SUPABASE_URL||'https://unconfigured.invalid').hostname!=='ildcowjsdbjadezhczmi.supabase.co')throw Error('Select the separate SEO GEO GO Supabase project.');
const client=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}}),dir='.local/ff-trial',file=dir+'/invite.json';await fs.mkdir(dir,{recursive:true});
let state;try{state=JSON.parse(await fs.readFile(file,'utf8'));}catch(error){if(error.code!=='ENOENT'||process.argv.includes('--close'))throw error;state={token:randomBytes(32).toString('hex'),createdAt:new Date().toISOString(),expiresAt:new Date(Date.now()+7*86400000).toISOString()};}
let row=await client.from('research_ff_campaigns').select('id,active,expires_at,max_redemptions,max_reserved_usd,reserved_usd').eq('token_hash',digest(state.token)).maybeSingle();if(row.error)throw Error(row.error.message);
if(!row.data){row=await client.from('research_ff_campaigns').insert({token_hash:digest(state.token),expires_at:state.expiresAt,max_redemptions:25,max_reserved_usd:25}).select('id,active,expires_at,max_redemptions,max_reserved_usd,reserved_usd').single();if(row.error)throw Error(row.error.message);}
state.id=row.data.id;state.url='https://seogeogo.com/app/?invite=family#invite='+state.token;await fs.writeFile(file,JSON.stringify(state),{mode:0o600});
if(process.argv.includes('--close')){const result=await client.from('research_ff_campaigns').update({active:false}).eq('id',state.id);if(result.error)throw Error(result.error.message);row.data.active=false;}
const claimed=await client.from('research_ff_redemptions').select('owner_id',{head:true,count:'exact'}).eq('campaign_id',state.id);if(claimed.error)throw Error(claimed.error.message);
console.log(JSON.stringify({...row.data,redemptions:claimed.count,remaining:row.data.max_redemptions-claimed.count,privateLinkFile:file}));
if(process.argv.includes('--show-link'))console.log(state.url);
