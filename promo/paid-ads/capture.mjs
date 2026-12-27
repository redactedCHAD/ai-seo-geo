// Captures deliberately published report content only. Never opens an account job.
import fs from 'node:fs/promises';
import {openBrowser} from '../node_modules/@remotion/renderer/dist/index.js';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=path.resolve('promo/paid-ads/assets');await fs.mkdir(dir,{recursive:true});
const sheets=['dashboard/styles.css','dashboard/product-theme.css','app-ui/report.css','site/premium-ui.css'];
let css='';for(const file of sheets){const raw=await fs.readFile(file,'utf8');css+=raw.replace(/url\((['"]?)([^)'"\s]+)\1\)/g,(_,q,u)=>`url("${u.startsWith('/')?pathToFileURL(path.resolve('.'+u)).href:new URL(u,pathToFileURL(path.resolve(file))).href}")`);}
const browser=await openBrowser('chrome',{browserExecutable:'C:/Program Files/Google/Chrome/Application/chrome.exe',logLevel:'error'});
try{
 const page=await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}});
 await page.setViewport({width:600,height:1200,deviceScaleFactor:2});
 await page._client().send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await page.goto({url:'https://seogeogo.com/app/report.html?sample=distropixel',timeout:30000});
 for(let n=0;n<50;n++){if(await page.evaluate(()=>!!document.querySelector('.business-action')))break;await new Promise(r=>setTimeout(r,200));}
 await page.evaluate(()=>document.fonts.ready);
 async function capture(name,selector,maxHeight=1100){
  const html=await page.evaluate(selector=>document.querySelector(selector).outerHTML,selector);
  const documentPath=path.join(dir,name+'.html');
  await fs.writeFile(documentPath,`<!doctype html><meta charset="utf-8"><style>${css}\nbody{margin:0!important;padding:0!important}.capture-wrap{width:480px;padding:20px}#sourceDialog{position:relative;inset:auto;margin:0;width:100%;max-height:none;overflow:hidden}.capture-wrap .dashboard-exports{display:flex;flex-wrap:wrap;position:static}</style><body data-site="customer"><main class="capture-wrap">${html.replace('<dialog','<section').replace('</dialog>','</section>')}</main>`);
  const shotPage=await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:1,onBrowserLog:null,onLog:()=>{}});
  await shotPage.setViewport({width:480,height:1100,deviceScaleFactor:2});
  await shotPage.goto({url:pathToFileURL(documentPath).href,timeout:30000});await shotPage.evaluate(()=>document.fonts.ready);
  const rect=await shotPage.evaluate(maxHeight=>({x:0,y:0,width:480,height:Math.min(maxHeight,document.querySelector('.capture-wrap').getBoundingClientRect().height)}),maxHeight);
  const shot=await shotPage._client().send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{...rect,scale:1}});
  await fs.writeFile(path.join(dir,name+'.png'),Buffer.from(shot.value.data,'base64'));await shotPage.close();return rect;
 }
 const meta={source:'https://seogeogo.com/app/report.html?sample=distropixel',sampleDate:'2026-12-12',viewport:600,deviceScaleFactor:2,captures:{}};
 meta.captures.action=await capture('action','.business-action',650);
 console.log(await page.evaluate(()=>({action:document.querySelector('.business-action').innerText,toolbar:document.querySelector('#printPdf')?.parentElement?.outerHTML||[...document.querySelectorAll('button')].filter(b=>/PDF|Markdown/.test(b.textContent)).map(b=>b.parentElement.outerHTML).slice(0,2)})));
 await page.evaluate(()=>document.querySelector('.business-affected').open=true);
 meta.captures.expanded=await capture('action-expanded','.business-action',900);
 // Actual source inspection, triggered through the live report's own handler.
 await page.evaluate(()=>document.querySelector('.business-action [data-evidence]').click());
 await new Promise(r=>setTimeout(r,350));
 meta.captures.source=await capture('source','#sourceDialog',800);
 await page.evaluate(()=>document.getElementById('sourceDialog').close());
 await page.evaluate(()=>document.querySelector('[data-tab="performance"]').click());
 await new Promise(r=>setTimeout(r,150));
 console.log(await page.evaluate(()=>({panels:[...document.querySelectorAll('#appRoot section')].slice(0,5).map(n=>({class:n.className,text:n.textContent.slice(0,100)}))})));
 meta.captures.performance=await capture('performance','#appRoot',850);
 await page.evaluate(()=>document.querySelector('[data-tab="ai"]').click());
 await new Promise(r=>setTimeout(r,150));
 meta.captures.ai=await capture('ai','#appRoot',850);
 await page.evaluate(()=>document.querySelector('[data-tab="competitors"]').click());
 await new Promise(r=>setTimeout(r,150));
 meta.captures.competitors=await capture('competitors','#appRoot',850);
 await page.evaluate(()=>document.querySelector('[data-tab="authority"]').click());
 await new Promise(r=>setTimeout(r,150));
 meta.captures.authority=await capture('authority','#appRoot',850);
 await page.evaluate(()=>document.querySelector('[data-tab="overview"]').click());
 const toolbar=await page.evaluate(()=>{const p=[...document.querySelectorAll('button')].find(b=>/PDF/.test(b.textContent));p.parentElement.id='captureDownloads';return p.parentElement.outerHTML;});console.log({downloadToolbar:toolbar.slice(0,1500)});
 meta.captures.downloads=await capture('downloads','#captureDownloads',650);
 await fs.writeFile(path.join(dir,'capture-provenance.json'),JSON.stringify(meta,null,2));
}finally{await Promise.race([browser.close({silent:true}),new Promise(r=>setTimeout(r,8000))]);}
process.exit(0);
