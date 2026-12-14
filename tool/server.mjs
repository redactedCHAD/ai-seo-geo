import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFile,stat} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {Store} from './store.mjs';
import {normalizeUrl,propertyMatches,parseUpload} from './inputs.mjs';
import {cli,connections,quote,tregExecutable,redact} from './treg.mjs';
import {runAudit} from './pipeline.mjs';
import {syncAudit} from './sync.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
try{process.loadEnvFile(path.join(root,'.env'));}catch(e){if(e.code!=='ENOENT')throw e;}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.md':'text/markdown; charset=utf-8'};
export function createWorkspace({directory=path.join(root,'.local','research'),port=4183,run=runAudit}={}){
 const store=new Store(directory),token=randomUUID(),plans=new Map();let tail=Promise.resolve(),active=0,accountCache=null,accountAt=0;const oauth=new Map();
 const accountList=async()=>{if(accountCache&&Date.now()-accountAt<60000)return accountCache;accountCache=await connections(store);accountAt=Date.now();return accountCache;};
 const send=(res,status,body,type='application/json; charset=utf-8',extra={})=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',...extra});res.end(type.startsWith('application/json')?JSON.stringify(body):body);};
 async function body(req){if(!String(req.headers['content-type']).startsWith('application/json'))throw Error('Use JSON requests');let length=0,chunks=[];for await(const b of req){length+=b.length;if(length>16e6)throw Error('Request is too large');chunks.push(b);}return JSON.parse(Buffer.concat(chunks).toString());}
 const server=http.createServer(async(req,res)=>{
  const allowedHosts=new Set([`127.0.0.1:${port}`,`localhost:${port}`]);if(!allowedHosts.has(req.headers.host)){send(res,403,{error:'Local workspace host required'});return;}
  const base='http://'+req.headers.host,u=new URL(req.url,base);
  try{
   if(u.pathname.startsWith('/api/tool/')){
    if(req.method==='POST'&&(req.headers.origin!==base||req.headers['x-workspace-token']!==token)){send(res,403,{error:'Refresh the local workspace before trying again'});return;}
    if(req.method==='GET'&&u.pathname==='/api/tool/status'){let available=true;try{await cli(['--version'],5000);}catch{available=false;}send(res,200,{mode:'local',workspaceToken:token,tregAvailable:available,stats:store.stats(),activeJobs:active,database:'SQLite / .local/research/research.sqlite',supabaseConfigured:!!(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY),auth:'Operator-only local workspace; no public accounts'});return;}
    if(req.method==='GET'&&u.pathname==='/api/tool/connections'){send(res,200,await accountList());return;}
    if(req.method==='POST'&&u.pathname==='/api/tool/connections/refresh'){accountAt=0;send(res,200,await accountList());return;}
    if(req.method==='POST'&&u.pathname==='/api/tool/connect'){
     const b=await body(req);if(!['google-search-console','google-analytics'].includes(b.provider))throw Error('Unsupported connection');if(oauth.get(b.provider)?.status==='pending'){send(res,200,oauth.get(b.provider));return;}
     const state={provider:b.provider,status:'pending',message:'Complete the Google consent window opened by Treg, then refresh properties.'};oauth.set(b.provider,state);const child=spawn(tregExecutable(),['connections','connect','--provider',b.provider],{windowsHide:true,stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',b=>{log=redact((log+b).slice(-10000));});child.stderr.on('data',b=>{log=redact((log+b).slice(-10000));});const timer=setTimeout(()=>child.kill(),300000);child.once('error',e=>{clearTimeout(timer);state.status='failed';state.message=redact(e.message);});child.once('exit',code=>{clearTimeout(timer);state.status=code===0?'complete':'failed';state.message=code===0?'Connection finished. Refresh properties.':'Connection did not complete. Try the shown CLI command in your terminal.';accountAt=0;store.snapshot('oauth-attempt',{provider:b.provider,status:state.status,diagnostic:log});});send(res,202,state);return;
    }
    if(req.method==='POST'&&u.pathname==='/api/tool/plan'){
     if(plans.size>20)for(const[k,p]of plans)if(new Date(p.expiresAt)<new Date())plans.delete(k);if(plans.size>20)throw Error('Too many unfinished plans. Start or discard existing plans first.');
     const b=await body(req);const config={url:normalizeUrl(String(b.url||'')),maxPages:Math.max(1,Math.min(25,Number(b.maxPages)||5)),budget:Math.max(0,Math.min(5,Number(b.budget)||0)),keywords:(Array.isArray(b.keywords)?b.keywords:[]).map(String).map(s=>s.trim()).filter(Boolean).slice(0,5),prompt:String(b.prompt||'').trim().slice(0,1000),research:[...new Set((Array.isArray(b.research)?b.research:[]).filter(x=>['authority','keywords','serp','performance','answers'].includes(x)))],gsc:b.gsc||null,ga4:b.ga4||null,retention:'private operator research archive',pipelineVersion:1};
     if(config.keywords.some(x=>x.length>150))throw Error('Keywords must be under 150 characters');if(config.research.includes('answers')&&config.prompt.length<10)throw Error('Add a buyer question for AI research');if(config.research.some(x=>['keywords','serp'].includes(x))&&!config.keywords.length)throw Error('Add at least one keyword for keyword or SERP research');
     if(config.gsc||config.ga4){const accounts=await accountList();if(config.gsc&&(!accounts.gsc.some(x=>x.id===config.gsc)||!propertyMatches(config.gsc,config.url)))throw Error('Select an accessible GSC property that covers this URL');if(config.ga4&&(!accounts.ga4.some(x=>x.id===config.ga4)||b.ga4Confirmed!==true))throw Error('Confirm that the selected accessible GA4 property belongs to this website');}
     const uploads=(b.uploads||[]);if(uploads.length>2)throw Error('Upload at most one export per source');const parsed=[];const kinds=new Set();for(const file of uploads){if(kinds.has(file.kind)||config[file.kind])throw Error('Choose a connection or one CSV for each source');kinds.add(file.kind);if(file.bytesBase64&&!/^[A-Za-z0-9+/]*={0,2}$/.test(file.bytesBase64))throw Error('Invalid CSV byte encoding');const buffer=file.bytesBase64?Buffer.from(file.bytesBase64,'base64'):Buffer.from(String(file.text||''),'utf8');if(buffer.length>5e6)throw Error('CSV must be under 5 MB');const data=parseUpload(buffer.toString('utf8'),file.kind);parsed.push({kind:file.kind,filename:path.basename(String(file.filename||'export.csv')),buffer,...data});}
     const plan=await quote(config);if(plan.totalReserved>config.budget+1e-9)throw Error(`This plan reserves $${plan.totalReserved.toFixed(4)}. Increase the budget or select fewer research modules.`);
     const id=store.create(config);store.update(id,'draft');for(const file of parsed)store.upload(id,file.kind,file.filename,file.buffer,file.rows,file.metadata);store.event(id,'plan_created',{expectedUsd:plan.totalExpected,reservedUsd:plan.totalReserved,expiresAt:plan.expiresAt});plans.set(id,{...plan,config});store.snapshot('audit-plan',{runId:id,...plan});send(res,200,{id,...plan,calls:plan.calls.map(({catalog,...c})=>c),imports:parsed.map(x=>x.metadata),config});return;
    }
    if(req.method==='GET'&&u.pathname==='/api/tool/audits'){send(res,200,{runs:store.list(),stats:store.stats()});return;}
    const match=u.pathname.match(/^\/api\/tool\/audits\/([a-f0-9-]{36})(?:\/(run|archive|sync|report|markdown|evidence))?$/);
    if(match){const[id,action]=match.slice(1),audit=store.run(id);if(!audit){send(res,404,{error:'Audit not found'});return;}
     if(req.method==='POST'&&action==='run'){const approval=await body(req);const plan=plans.get(id);if(audit.status!=='draft'||!plan)throw Error('Review a fresh plan before running');if(approval.acceptMetered!==true)throw Error('Review and authorize the research plan');if(new Date(plan.expiresAt)<new Date())throw Error('Plan expired. Create a fresh quote for current prices.');plans.delete(id);store.update(id,'queued');active++;tail=tail.then(()=>run(store,id,plan)).catch(e=>{store.update(id,'failed',null,redact(e.message));store.event(id,'worker_failure',{error:redact(e.message)});}).finally(()=>active--);send(res,202,{id,status:'queued'});return;}
     if(req.method==='POST'&&action==='sync'){send(res,200,await syncAudit(store,id));return;}
     if(req.method==='GET'&&action==='archive'){send(res,200,store.bundle(id),'application/json; charset=utf-8',{'Content-Disposition':`attachment; filename="${audit.domain}-${id}-evidence.json"`});return;}
     if(req.method==='GET'&&['report','markdown'].includes(action)){const a=store.latestArtifact(id,action);if(!a){send(res,409,{error:'Report is not ready yet'});return;}send(res,200,Buffer.from(a.body),a.mime,action==='markdown'?{'Content-Disposition':`attachment; filename="${audit.domain}-${id}.md"`}:{'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; frame-ancestors 'none'; base-uri 'none'"});return;}
     if(req.method==='GET'&&!action){const evidence=store.evidence(id);send(res,200,{run:audit,findings:store.findings(id),evidence,uploads:store.db.prepare('SELECT id,kind,filename,sha256,bytes,metadata,created_at FROM uploads WHERE run_id=?').all(id),events:store.db.prepare('SELECT type,data,created_at FROM events WHERE run_id=? ORDER BY id DESC LIMIT 100').all(id),sync:store.db.prepare('SELECT status,attempts,error,synced_at FROM sync_outbox WHERE run_id=?').get(id)||null});return;}
    }
    const ev=u.pathname.match(/^\/api\/tool\/evidence\/([a-f0-9-]{36})$/);if(ev&&req.method==='GET'){const e=store.db.prepare('SELECT * FROM evidence WHERE id=?').get(ev[1]);if(!e){send(res,404,{error:'Evidence not found'});return;}send(res,200,{...e,body:Buffer.from(e.body||'').toString('utf8')});return;}
    send(res,404,{error:'Workspace endpoint not found'});return;
   }
   if(!['GET','HEAD'].includes(req.method)){send(res,405,'Method not allowed','text/plain');return;}
   const publish=path.join(root,'publish');let file=path.resolve(publish,'.'+decodeURIComponent(u.pathname));if(file!==publish&&!file.startsWith(publish+path.sep)){send(res,403,'Invalid path','text/plain');return;}if((await stat(file)).isDirectory())file=path.join(file,'index.html');const data=await readFile(file);send(res,200,data,mime[path.extname(file)]||'application/octet-stream',{'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'"});
  }catch(e){const status=e.code==='ENOENT'?404:400;send(res,status,{error:redact(e.message)});}
 });
 return {server,store,drain:()=>tail};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.TOOL_PORT||4183),workspace=createWorkspace({port,directory:process.env.TOOL_DATA_DIR||undefined});workspace.server.listen(port,'127.0.0.1',()=>console.log(`SEO GEO GO local workspace: http://127.0.0.1:${port}/tool/`));
 for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{workspace.server.close();workspace.drain().finally(()=>{workspace.store.close();process.exit(0);});});
}
