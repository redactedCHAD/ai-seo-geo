import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const window={};runInNewContext(await readFile('site/premium-ui.js','utf8'),{window,setTimeout,clearTimeout});const ui=window.SEOGEO_UI;
test('daily charts preserve zero observations and distinguish missing calendar dates',()=>{
 const rows=ui.normalisePoints([{date:'2026-12-01',impressions:0},{date:'2026-12-03',impressions:12},{date:'2026-12-04',impressions:null},{date:'2026-12-05',impressions:'not known'}]);
 assert.equal(rows.length,2);const days=ui.calendarPoints(rows);assert.equal(days.length,3);assert.equal(days[0].value,0);assert.equal(days[1].value,null);assert.equal(days[2].value,12);
 const html=ui.heatCells(rows);assert.ok(html.includes('is-missing'));assert.ok(html.includes('No observation'));assert.ok(html.includes('data-total="12"'));assert.ok(html.includes('aria-rowcount="7"'));
});
test('quota states do not manufacture a finite allowance for admin or zero-credit accounts',()=>{
 const admin=ui.quota(0,0,true);assert.ok(admin.includes('Unlimited'));assert.ok(!admin.includes('role="meter"'));assert.ok(!admin.includes('aria-valuemax'));
 assert.ok(ui.quota(0,0).includes('No active allowance'));const active=ui.quota(3,4);assert.ok(active.includes('1 remaining'));assert.ok(active.includes('aria-valuenow="3"'));assert.ok(active.includes('warning'));
});
test('chart labels and readouts escape untrusted report content',()=>{
 const html=ui.sparkBars([{label:'<img src=x onerror=alert(1)>',value:8}],'"unsafe"');assert.ok(!html.includes('<img'));assert.ok(html.includes('&lt;img'));assert.ok(html.includes('&quot;unsafe&quot;'));
 assert.ok(ui.sparkBars([]).includes('No date-grain evidence'));assert.ok(ui.segment(0,0).includes('total not available'));assert.ok(ui.segment(4,5).includes('80%'));
});
test('hold confirmation cancels on early release and blur, commits once, and respects disabled state',async()=>{
 let now=0,next=0;const frames=new Map();
 class Element extends EventTarget{constructor(){super();this.dataset={};this.style={setProperty(){}};this.isConnected=true;this.disabled=false;this.textContent='Start audit';this.classList={add(){}};}setAttribute(){}after(){}setPointerCapture(){}}
 const doc=new EventTarget();Object.assign(doc,{hidden:false,readyState:'loading',createElement:()=>new Element()});const win=new EventTarget();
 runInNewContext(await readFile('site/premium-ui.js','utf8'),{window:win,document:doc,MutationObserver:class{observe(){}},performance:{now:()=>now},requestAnimationFrame:fn=>{frames.set(++next,fn);return next;},cancelAnimationFrame:id=>frames.delete(id)});
 const button=new Element();let confirmed=0;win.SEOGEO_UI.bindHold(button,{onConfirm:()=>{confirmed++;}});
 const fire=(target,type,properties={})=>{const event=new Event(type,{cancelable:true});Object.assign(event,properties);target.dispatchEvent(event);};
 const down=()=>fire(button,'pointerdown',{button:0,pointerId:1,clientX:0,clientY:0});
 const advance=ms=>{const end=now+ms;while(now<end){now+=16;const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(now));}};
 down();advance(200);fire(button,'pointerup');advance(1500);assert.equal(confirmed,0);
 down();advance(700);fire(win,'blur');advance(1500);assert.equal(confirmed,0);
 down();advance(1400);fire(button,'pointerup');assert.equal(confirmed,1);await Promise.resolve();await Promise.resolve();advance(1500);assert.equal(confirmed,1);
 button.disabled=true;down();advance(1600);assert.equal(confirmed,1);
 const slowButton=new Element();let slowConfirm=0;win.SEOGEO_UI.bindHold(slowButton,{onConfirm:()=>{slowConfirm++;}});fire(slowButton,'pointerdown',{button:0,pointerId:1,clientX:0,clientY:0});now+=1300;const stalled=[...frames.values()];frames.clear();stalled.forEach(fn=>fn(now));assert.equal(slowConfirm,1,'A visible hold uses elapsed time even when frames are delayed');
 const stalledButton=new Element();let onRelease=0;win.SEOGEO_UI.bindHold(stalledButton,{onConfirm:()=>{onRelease++;}});fire(stalledButton,'keydown',{key:' ',repeat:false});now+=1300;fire(stalledButton,'keyup',{key:' '});assert.equal(onRelease,1,'Release includes time since the last painted frame');
});
test('status tags never imply completion for partial, failed or unknown collection',()=>{
 assert.equal(ui.statusState('partial').label,'Partial');assert.equal(ui.statusState('partial').kind,'idle');assert.equal(ui.statusState('running').kind,'busy');assert.equal(ui.statusState('failed').kind,'failed');assert.equal(ui.statusState('unexpected').label,'Unknown');assert.ok(!ui.statusTag('unexpected').includes('Complete'));assert.ok(!ui.statusTag('<script>alert(1)</script>').includes('<script>'));
});
test('reading progress clamps to its section and stays separate from collection state',()=>{
 assert.equal(ui.readingStats(100,2000,800,1000).percent,0);assert.equal(ui.readingStats(-1200,2000,800,1000).percent,100);assert.equal(ui.readingStats(-2400,2000,800,1000).minutesLeft,0);assert.equal(ui.readingStats(0,300,800,400).percent,100);assert.equal(ui.readingStats(-600,2000,800,1000).percent,50);
});
test('filter-grid status filters and free-text search combine without changing records',()=>{
 assert.equal(ui.filterMatch('ready','all','Moz authority','moz'),true);assert.equal(ui.filterMatch('ready','attention','Moz authority','moz'),false);assert.equal(ui.filterMatch('ready','ready','Moz authority','LIGHTHOUSE'),false);assert.equal(ui.filterMatch('attention','attention','Mobile Lighthouse failed',' lighthouse '),true);assert.equal(ui.filterMatch('missing','all','No available Google evidence',''),true);
});
test('async button actions run once while pending and never announce failed work as successful',async()=>{
 const original=ui.setButtonState,phases=[];ui.setButtonState=(button,state)=>phases.push(state);const button={disabled:false,isConnected:true};let finish,calls=0;
 try{const first=ui.runAction(button,()=>{calls++;return new Promise(resolve=>finish=resolve);}),second=ui.runAction(button,()=>{calls++;});assert.equal(first,second);await Promise.resolve();assert.equal(calls,1);assert.equal(button.disabled,true);finish('ready');assert.equal(await first,'ready');assert.deepEqual(phases,['pending','success']);assert.equal(button.disabled,false);clearTimeout(button._uiActionTimer);phases.length=0;await assert.rejects(ui.runAction(button,()=>Promise.reject(Error('Provider unavailable'))),/Provider unavailable/);assert.deepEqual(phases,['pending','error']);assert.equal(button.disabled,false);clearTimeout(button._uiActionTimer);}finally{ui.setButtonState=original;}
});
