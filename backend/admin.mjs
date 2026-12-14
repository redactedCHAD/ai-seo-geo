import {check} from './app-runtime.mjs';
export async function isAdmin(client,owner){return check(await client.from('research_admins').select('owner_id').eq('owner_id',owner)).length>0;}
