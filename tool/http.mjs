import {lookup} from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import {publicAddress,normalizeUrl} from './inputs.mjs';
export async function safeFetch(input,{maxBytes=2e6,redirects=4}={}){
 const u=new URL(normalizeUrl(input));const addresses=await lookup(u.hostname,{all:true});if(!addresses.length||addresses.some(x=>!publicAddress(x.address)))throw Error('Website resolves to a private or reserved network');const selected=addresses[0];
 return new Promise((resolve,reject)=>{const request=(u.protocol==='https:'?https:http).get(u,{headers:{'User-Agent':'SEO-GEO-GO/0.2 (+local operator research)'},lookup:(host,opts,cb)=>opts?.all?cb(null,[selected]):cb(null,selected.address,selected.family)},res=>{
  const status=res.statusCode,headers={...res.headers};delete headers['set-cookie'];
  if([301,302,303,307,308].includes(status)&&headers.location){res.resume();if(!redirects)return reject(Error('Too many redirects'));const target=new URL(headers.location,u).href;return safeFetch(target,{maxBytes,redirects:redirects-1}).then(result=>resolve({...result,redirects:[{url:u.href,status,location:headers.location},...(result.redirects||[])]}),reject);}
  const chunks=[];let count=0,truncated=false;const finish=()=>resolve({url:u.href,status,headers,body:Buffer.concat(chunks),truncated});res.on('data',chunk=>{const take=chunk.subarray(0,maxBytes-count);chunks.push(take);count+=take.length;if(count>=maxBytes){truncated=true;finish();res.destroy();}});res.on('end',finish);res.on('error',reject);
 });const timer=setTimeout(()=>request.destroy(Error('Website request timed out')),20000);request.on('close',()=>clearTimeout(timer));request.on('error',reject);});
}
export function robotsAllowed(text,pathname){
 const groups=[];let group=null,hasRules=false;
 for(const raw of text.split(/\r?\n/)){
  const line=raw.split('#')[0],colon=line.indexOf(':');if(colon<0)continue;
  const key=line.slice(0,colon).trim().toLowerCase(),value=line.slice(colon+1).trim();
  if(key==='user-agent'){
   if(!group||hasRules){group={agents:[],rules:[]};groups.push(group);hasRules=false;}
   group.agents.push(value.toLowerCase());
  }else if(group&&['allow','disallow'].includes(key)){hasRules=true;if(value)group.rules.push({value,allow:key==='allow'});}
 }
 const specific=groups.filter(g=>g.agents.includes('seo-geo-go'));
 const candidates=specific.length?specific:groups.filter(g=>g.agents.includes('*'));
 const matched=[];
 for(const rule of candidates.flatMap(g=>g.rules)){
  const anchored=rule.value.endsWith('$'),value=anchored?rule.value.slice(0,-1):rule.value;
  const pattern=value.split('*').map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*');
  if(new RegExp('^'+pattern+(anchored?'$':'')).test(pathname))matched.push({...rule,length:Buffer.byteLength(value.replaceAll('*',''))});
 }
 matched.sort((a,b)=>b.length-a.length||Number(b.allow)-Number(a.allow));return matched[0]?.allow??true;
}
