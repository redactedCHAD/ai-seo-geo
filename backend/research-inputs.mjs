import {check} from './app-runtime.mjs';import {propertyMatches} from '../tool/inputs.mjs';import {googleResources} from './google.mjs';
export async function validateSources(client,owner,config,{ga4Confirmed=false}={}){
 const ids=config.uploads;if(!Array.isArray(ids)||ids.length>2||ids.some(id=>!/^[a-f0-9-]{36}$/.test(id)))throw Object.assign(Error('Choose at most one CSV per Google source.'),{status:400});
 let uploads=[];if(ids.length){uploads=check(await client.from('research_uploads').select('id,kind').eq('owner_id',owner).eq('status','ready').in('id',ids));if(uploads.length!==ids.length||new Set(uploads.map(x=>x.kind)).size!==uploads.length)throw Object.assign(Error('A selected CSV is unavailable or duplicates the other source.'),{status:400});}
 if((config.gsc&&uploads.some(x=>x.kind==='gsc'))||(config.ga4&&uploads.some(x=>x.kind==='ga4')))throw Object.assign(Error('Choose either a connected property or a CSV for each source.'),{status:400});
 config.uploadKinds=uploads.map(x=>x.kind);
 if(config.gsc||config.ga4){const connected=await googleResources(client,owner);
  if(config.gsc&&(!connected.gsc.resources.some(x=>x.id===config.gsc)||!propertyMatches(config.gsc,config.url)))throw Object.assign(Error('Choose a connected Search Console property that covers this website.'),{status:400});
  if(config.ga4&&(!connected.ga4.resources.some(x=>x.id===config.ga4)||!ga4Confirmed))throw Object.assign(Error('Choose your connected Analytics property and confirm that it belongs to this website.'),{status:400});
 }
}
