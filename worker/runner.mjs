/** Private saved-report renderer. Fresh metered research remains operator-only. */
import {createClient} from '@supabase/supabase-js';
import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('..',import.meta.url));
if(process.env.INTEL_WORKER_ENABLED!=='true')throw Error('Set INTEL_WORKER_ENABLED=true on the dedicated worker host only.');
const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}});
const base=path.resolve(process.env.INTEL_WORKER_DATA_DIR||path.join(root,'.local','jobs'));
const check=r=>{if(r.error)throw r.error;return r.data;};
let stopping=false;process.on('SIGTERM',()=>{stopping=true;});process.on('SIGINT',()=>{stopping=true;});
do{
 const job=check(await db.rpc('intel_claim'))[0];
 if(!job){if(process.argv.includes('--once'))break;await new Promise(r=>setTimeout(r,5000));continue;}
 const dir=path.join(base,job.id,job.lease_token);await mkdir(dir,{recursive:true});
 try{
  for(const name of ['site','dashboard','reports','tool-ui','app-ui','tool'])await cp(path.join(root,name),path.join(dir,name),{recursive:true});
  await cp(path.join(root,'index.html'),path.join(dir,'index.html'));
  const env={...process.env,AUDIT_WORKSPACE:dir};for(const key of Object.keys(env))if(/^(SUPABASE_|TREG_|SMTP_|STRIPE_|RESEND_)/.test(key))delete env[key];
  await new Promise((accept,reject)=>{const child=spawn(process.execPath,[path.join(root,'scripts','build-product.mjs')],{cwd:root,env,windowsHide:true,stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',b=>{log=(log+b).slice(-20000);});child.stderr.on('data',b=>{log=(log+b).slice(-20000);});const timer=setTimeout(()=>child.kill(),120000);child.once('error',e=>{clearTimeout(timer);reject(e);});child.once('exit',code=>{clearTimeout(timer);writeFile(path.join(dir,'build.log'),log).catch(()=>{});code===0?accept():reject(Error('Report build failed'));});});
  const manifest=[];
  for(const[kind,relative]of [['report',`reports/${job.site_key}/index.html`],['markdown',`reports/${job.site_key}/implementation-dossier.md`],['dashboard',`downloads/${job.site_key}-dashboard.html`]]){
   let data=await readFile(path.join(dir,'publish',relative));
   if(kind==='report'){let html=data.toString('utf8'),css=await readFile(path.join(dir,'site','report.css'),'utf8');const font=(await readFile(path.join(dir,'site','dm-sans.woff2'))).toString('base64');css=css.replaceAll('/site/dm-sans.woff2','data:font/woff2;base64,'+font);html=html.replace('<link rel="stylesheet" href="/site/report.css">',`<style>${css}</style>`);for(const icon of ['mark.svg','wordmark.svg'])html=html.replaceAll('/site/'+icon,'data:image/svg+xml;base64,'+(await readFile(path.join(dir,'site',icon))).toString('base64'));data=Buffer.from(html);}
   const filename=job.site_key+'-'+kind+(kind==='markdown'?'.md':'.html');
   const object_path=`${job.owner_id}/${job.id}/${job.lease_token}/${filename}`;
   check(await db.storage.from('intel-outputs').upload(object_path,data,{contentType:'application/octet-stream'}));manifest.push({kind,filename,object_path,bytes:data.length});
  }
  if(!check(await db.rpc('intel_finish',{p_job:job.id,p_lease:job.lease_token,p_artifacts:manifest})))throw Error('Job lease expired');
  console.log(JSON.stringify({job:job.id,status:'complete',mode:'saved-report'}));
 }catch(e){await writeFile(path.join(dir,'worker-error.log'),e.message);console.error(JSON.stringify({job:job.id,status:'failed'}));check(await db.from('intel_jobs').update({status:'failed',error_message:'Report build could not complete',lease_token:null,lease_until:null}).eq('id',job.id).eq('lease_token',job.lease_token));}
}while(!stopping&&!process.argv.includes('--once'));
