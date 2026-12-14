import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {Store} from '../tool/store.mjs';
import {parseUpload,normalizeUrl,publicAddress,propertyMatches} from '../tool/inputs.mjs';
import {analyzePage} from '../tool/pipeline.mjs';
import {renderArtifacts} from '../tool/reports.mjs';
import {createWorkspace} from '../tool/server.mjs';
import {robotsAllowed} from '../tool/http.mjs';
const temp=async()=>{const base=path.resolve('.local','test-workspaces');await mkdir(base,{recursive:true});return mkdtemp(path.join(base,'tool-'));};
test('original CSV bytes, quoted multiline rows, evidence and report versions survive reopening',async()=>{
 const directory=await temp(),csv=Buffer.from('\uFEFFTop pages,Clicks,Impressions,CTR,Position\r\n"https://example.com/a,part","1,200","4,000",30%,2.1\r\n"https://example.com/b\nline",3,50,6%,4\r\n');const parsed=parseUpload(csv.toString(),'gsc');assert.equal(parsed.rows.length,2);assert.equal(parsed.rows[0].Clicks,'1,200');assert.equal(parsed.metadata.invalidNumericRows,0);let store=new Store(directory);const id=store.create({url:'https://example.com/'},'test');store.upload(id,'gsc','pages.csv',csv,parsed.rows,parsed.metadata);const ev=store.begin(id,'fixture','https://example.com/');const raw='<html><body><script>untrusted()</script><h1>Example</h1></body></html>';store.finish(ev,{body:raw});store.finding(id,ev,'technical','medium','Review title','No title in test fixture','https://example.com/','Add an accurate title.');store.update(id,'complete',{pageCount:1,pages:[],totals:{}});await renderArtifacts(store,id);await renderArtifacts(store,id);store.close();store=new Store(directory);const bundle=store.bundle(id);assert.equal(bundle.evidence[0].body,raw);assert.deepEqual(Buffer.from(bundle.uploads[0].bodyBase64,'base64'),csv);assert.equal(bundle.uploads[0].rows[1].data['Top pages'],'https://example.com/b\nline');assert.equal(bundle.artifacts.length,4);assert.equal(store.latestArtifact(id,'report').version,2);assert.ok(Buffer.from(store.latestArtifact(id,'report').body).toString().includes('Print / save PDF'));store.close();
});
test('crawl input rejects local addresses and extraction never executes source scripts',()=>{
 for(const value of ['http://localhost','http://127.0.0.1','file:///etc/passwd','https://user:pass@example.com','https://example.com:8080'])assert.throws(()=>normalizeUrl(value));
 for(const ip of ['127.0.0.1','10.2.3.4','169.254.169.254','172.20.1.1','192.168.1.2','::1','fd00::1','::ffff:127.0.0.1','2002:7f00:1::1','64:ff9b::7f00:1','2001:db8::1','3fff::1'])assert.equal(publicAddress(ip),false,ip);
 assert.equal(publicAddress('8.8.8.8'),true);assert.equal(propertyMatches('sc-domain:example.com','https://www.example.com/a'),true);assert.equal(propertyMatches('sc-domain:example.com','https://notexample.com'),false);
 const p=analyzePage('https://example.com/','<html lang="en"><head><title>A &amp; B</title><meta content="A description" name="description"></head><body><h1>Heading</h1><script>throw new Error("Never execute")</script><a href="/page">A page</a><a href="javascript:alert(1)">No</a><img src="x"></body></html>');assert.equal(p.title,'A & B');assert.equal(p.description,'A description');assert.equal(p.links.length,1);assert.equal(p.missingImageAlt,1);assert.ok(!p.text.includes('Never execute'));
});
test('robots merges consecutive agents, prefers the named agent and resolves longest rules',()=>{
 const shared='User-agent: Googlebot\nUser-agent: *\nDisallow: /private\nAllow: /private/public\n';
 assert.equal(robotsAllowed(shared,'/private/a'),false);assert.equal(robotsAllowed(shared,'/private/public/a'),true);
 const named=shared+'\nUser-agent: SEO-GEO-GO\nDisallow: /locked/*\nAllow: /locked/open$\n';
 assert.equal(robotsAllowed(named,'/private/a'),true);assert.equal(robotsAllowed(named,'/locked/a'),false);assert.equal(robotsAllowed(named,'/locked/open'),true);assert.equal(robotsAllowed(named,'/locked/open/more'),false);
 assert.equal(robotsAllowed('User-agent: *\nDisallow: /file.pdf$','/fileXpdf'),true);
});
test('operator API enforces origin, explicit plan approval and single execution while retaining CSV inputs',async()=>{
 const port=43987,workspace=createWorkspace({directory:await temp(),port,run:async(store,id)=>{store.update(id,'complete',{pageCount:0});}});await new Promise(r=>workspace.server.listen(port,'127.0.0.1',r));const base='http://127.0.0.1:'+port;
 try{const status=await(await fetch(base+'/api/tool/status')).json();const post=(route,body,origin=base)=>fetch(base+'/api/tool/'+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Workspace-Token':status.workspaceToken},body:JSON.stringify(body)});
  const input={url:'example.com',maxPages:5,budget:0,research:[],uploads:[{kind:'ga4',filename:'traffic.csv',text:'# Exported GA4 data\nSession default channel group,Sessions,Active users\nOrganic Search,12,9\n'}]};assert.equal((await post('plan',input,'https://evil.example')).status,403);assert.equal(workspace.store.stats().runs,0);
  assert.equal((await post('plan',{...input,url:'http://127.0.0.1'})).status,400);const response=await post('plan',input);assert.equal(response.status,200);const plan=await response.json();assert.equal(plan.totalExpected,0);assert.equal(workspace.store.stats().import_rows,1);assert.equal((await post('audits/'+plan.id+'/run',{})).status,400);assert.equal((await post('audits/'+plan.id+'/run',{acceptMetered:true})).status,202);await workspace.drain();assert.equal((await post('audits/'+plan.id+'/run',{acceptMetered:true})).status,400);const archive=await(await fetch(base+'/api/tool/audits/'+plan.id+'/archive')).json();assert.equal(archive.run.status,'complete');assert.equal(archive.uploads.length,1);assert.equal(archive.uploads[0].rows[0].data.Sessions,'12');
 }finally{await new Promise(r=>workspace.server.close(r));workspace.store.close();}
});
