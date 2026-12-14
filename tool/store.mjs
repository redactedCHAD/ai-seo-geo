import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {randomUUID,createHash} from 'node:crypto';
export const now=()=>new Date().toISOString();
export const hash=x=>createHash('sha256').update(x).digest('hex');
export class Store{
 constructor(directory,{recover=true}={}){mkdirSync(directory,{recursive:true});this.file=path.join(directory,'research.sqlite');this.db=new DatabaseSync(this.file);this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS schema_migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);
 INSERT OR IGNORE INTO schema_migrations VALUES(1,datetime('now'));
 CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY, domain TEXT NOT NULL, url TEXT NOT NULL, status TEXT NOT NULL, config TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, summary TEXT, error TEXT, purpose TEXT NOT NULL DEFAULT 'research', schema_version INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS evidence(id TEXT PRIMARY KEY, run_id TEXT REFERENCES runs(id), source TEXT NOT NULL, endpoint TEXT NOT NULL, request_json TEXT NOT NULL, status TEXT NOT NULL, http_status INTEGER, headers_json TEXT, body BLOB, sha256 TEXT, bytes INTEGER, truncated INTEGER NOT NULL DEFAULT 0, started_at TEXT NOT NULL, finished_at TEXT, error TEXT, cost_estimate REAL, cost_actual REAL, call_id TEXT, diagnostic TEXT);
 CREATE INDEX IF NOT EXISTS evidence_run ON evidence(run_id,started_at);
 CREATE INDEX IF NOT EXISTS evidence_source ON evidence(source,endpoint,finished_at);
 CREATE TABLE IF NOT EXISTS uploads(id TEXT PRIMARY KEY, run_id TEXT NOT NULL REFERENCES runs(id), kind TEXT NOT NULL, filename TEXT NOT NULL, body BLOB NOT NULL, sha256 TEXT NOT NULL, bytes INTEGER NOT NULL, metadata TEXT NOT NULL, created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS import_rows(upload_id TEXT REFERENCES uploads(id), row_number INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(upload_id,row_number));
 CREATE TABLE IF NOT EXISTS findings(id TEXT PRIMARY KEY, run_id TEXT NOT NULL REFERENCES runs(id), evidence_id TEXT REFERENCES evidence(id), category TEXT NOT NULL, severity TEXT NOT NULL, title TEXT NOT NULL, detail TEXT NOT NULL, url TEXT, recommendation TEXT NOT NULL, created_at TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS findings_run ON findings(run_id,category);
 CREATE TABLE IF NOT EXISTS metrics(id TEXT PRIMARY KEY,run_id TEXT NOT NULL REFERENCES runs(id),evidence_id TEXT REFERENCES evidence(id),source TEXT NOT NULL,subject TEXT NOT NULL,name TEXT NOT NULL,value REAL NOT NULL,unit TEXT NOT NULL,dimensions TEXT NOT NULL,observed_at TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS metric_series ON metrics(subject,source,name,observed_at);
 CREATE INDEX IF NOT EXISTS metric_run ON metrics(run_id);
 CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, run_id TEXT REFERENCES runs(id), type TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS artifacts(id TEXT PRIMARY KEY, run_id TEXT NOT NULL REFERENCES runs(id), kind TEXT NOT NULL, version INTEGER NOT NULL, mime TEXT NOT NULL, body BLOB NOT NULL, sha256 TEXT NOT NULL, bytes INTEGER NOT NULL, created_at TEXT NOT NULL, UNIQUE(run_id,kind,version));
 CREATE TABLE IF NOT EXISTS sync_outbox(run_id TEXT PRIMARY KEY REFERENCES runs(id), status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0, error TEXT, synced_at TEXT);
 CREATE TABLE IF NOT EXISTS workspace_snapshots(id TEXT PRIMARY KEY, kind TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL);
 `);if(recover){this.db.prepare("UPDATE runs SET status='interrupted',error='The local runner stopped. Existing evidence is retained; start a new audit to collect again.',updated_at=? WHERE status IN ('queued','running')").run(now());this.db.prepare("UPDATE evidence SET status='interrupted',error='Runner stopped before completion',finished_at=? WHERE status='pending'").run(now());}
 }
 create(config,purpose='research',id=randomUUID()){this.db.prepare('INSERT INTO runs(id,domain,url,status,config,created_at,updated_at,purpose) VALUES(?,?,?,?,?,?,?,?)').run(id,new URL(config.url).hostname,config.url,'queued',JSON.stringify(config),now(),now(),purpose);return id;}
 run(id){const r=this.db.prepare('SELECT * FROM runs WHERE id=?').get(id);return r?{...r,config:JSON.parse(r.config),summary:r.summary?JSON.parse(r.summary):null}:null;}
 list(){return this.db.prepare('SELECT id,domain,url,status,created_at,updated_at,summary,purpose FROM runs ORDER BY created_at DESC LIMIT 100').all().map(r=>({...r,summary:r.summary?JSON.parse(r.summary):null}));}
 update(id,status,summary=null,error=null){this.db.prepare('UPDATE runs SET status=?,summary=?,error=?,updated_at=? WHERE id=?').run(status,summary?JSON.stringify(summary):null,error,now(),id);}
 event(run,type,data={}){this.db.prepare('INSERT INTO events(run_id,type,data,created_at) VALUES(?,?,?,?)').run(run,type,JSON.stringify(data),now());}
 begin(run,source,endpoint,request={},cost=0){const id=randomUUID();this.db.prepare('INSERT INTO evidence(id,run_id,source,endpoint,request_json,status,started_at,cost_estimate) VALUES(?,?,?,?,?,?,?,?)').run(id,run,source,endpoint,JSON.stringify(request),'pending',now(),cost);return id;}
 finish(id,{body='',status='complete',httpStatus=null,headers={},error=null,truncated=false,actual=null,callId=null,diagnostic=null}={}){const b=Buffer.isBuffer(body)?body:Buffer.from(typeof body==='string'?body:JSON.stringify(body));this.db.prepare('UPDATE evidence SET status=?,http_status=?,headers_json=?,body=?,sha256=?,bytes=?,truncated=?,finished_at=?,error=?,cost_actual=?,call_id=?,diagnostic=? WHERE id=?').run(status,httpStatus,JSON.stringify(headers),b,hash(b),b.length,Number(truncated),now(),error,actual,callId,diagnostic,id);}
 evidence(run,includeBody=false){return this.db.prepare(`SELECT ${includeBody?'*':'id,run_id,source,endpoint,request_json,status,http_status,sha256,bytes,truncated,started_at,finished_at,error,cost_estimate,cost_actual,call_id'} FROM evidence WHERE run_id=? ORDER BY started_at`).all(run).map(r=>({...r,request:JSON.parse(r.request_json),...(includeBody?{body:Buffer.from(r.body||'').toString('utf8'),bodyBase64:Buffer.from(r.body||'').toString('base64')}:{} )}));}
 upload(run,kind,filename,buffer,rows,metadata){const id=randomUUID();this.db.exec('BEGIN');try{this.db.prepare('INSERT INTO uploads VALUES(?,?,?,?,?,?,?,?,?)').run(id,run,kind,filename,buffer,hash(buffer),buffer.length,JSON.stringify(metadata),now());const ins=this.db.prepare('INSERT INTO import_rows VALUES(?,?,?)');rows.forEach((row,i)=>ins.run(id,i+1,JSON.stringify(row)));this.db.exec('COMMIT');return id;}catch(e){this.db.exec('ROLLBACK');throw e;}}
 findings(run){return this.db.prepare('SELECT * FROM findings WHERE run_id=? ORDER BY CASE severity WHEN \'high\' THEN 1 WHEN \'medium\' THEN 2 ELSE 3 END,created_at').all(run);}
 finding(run,evidence,category,severity,title,detail,url,recommendation){this.db.prepare('INSERT INTO findings VALUES(?,?,?,?,?,?,?,?,?,?)').run(randomUUID(),run,evidence,category,severity,title,detail,url,recommendation,now());}
 artifact(run,kind,mime,body){const b=Buffer.from(body),version=Number(this.db.prepare('SELECT COALESCE(MAX(version),0)+1 AS v FROM artifacts WHERE run_id=? AND kind=?').get(run,kind).v);this.db.prepare('INSERT INTO artifacts VALUES(?,?,?,?,?,?,?,?,?)').run(randomUUID(),run,kind,version,mime,b,hash(b),b.length,now());}
 latestArtifact(run,kind){return this.db.prepare('SELECT * FROM artifacts WHERE run_id=? AND kind=? ORDER BY version DESC LIMIT 1').get(run,kind);}
 bundle(run){return {schemaVersion:1,run:this.run(run),evidence:this.evidence(run,true),uploads:this.db.prepare('SELECT * FROM uploads WHERE run_id=?').all(run).map(r=>({...r,bodyBase64:Buffer.from(r.body).toString('base64'),body:undefined,rows:this.db.prepare('SELECT row_number,data FROM import_rows WHERE upload_id=? ORDER BY row_number').all(r.id).map(x=>({...x,data:JSON.parse(x.data)}))})),metrics:this.db.prepare('SELECT * FROM metrics WHERE run_id=?').all(run),findings:this.findings(run),events:this.db.prepare('SELECT * FROM events WHERE run_id=? ORDER BY id').all(run),artifacts:this.db.prepare('SELECT * FROM artifacts WHERE run_id=?').all(run).map(r=>({...r,bodyBase64:Buffer.from(r.body).toString('base64'),body:undefined}))};}
 metric(run,evidence,source,subject,name,value,unit='count',dimensions={}){if(!Number.isFinite(value))return;this.db.prepare('INSERT INTO metrics VALUES(?,?,?,?,?,?,?,?,?,?)').run(randomUUID(),run,evidence,source,subject,name,value,unit,JSON.stringify(dimensions),now());}
 stats(){return Object.fromEntries(['runs','evidence','uploads','import_rows','metrics','findings','artifacts'].map(name=>[name,this.db.prepare(`SELECT COUNT(*) n FROM ${name}`).get().n]));}
 snapshot(kind,body){this.db.prepare('INSERT INTO workspace_snapshots VALUES(?,?,?,?)').run(randomUUID(),kind,JSON.stringify(body),now());}
 close(){this.db.close();}
}
