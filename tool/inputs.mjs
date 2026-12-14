import {parse} from 'csv-parse/sync';
import {isIP} from 'node:net';
export function publicAddress(address){
 const ip=address.toLowerCase();if(isIP(ip)===6){
  // Only globally routed unicast; reject mapped/transition/documentation networks.
  const expanded=new URL('http://['+ip+']/').hostname.slice(1,-1);
  return /^[23]/.test(expanded)&&!(/^(2001:(?:[01]:|2:|db8:)|2002:|3fff:)/.test(expanded));
 }
 if(isIP(ip)!==4)return false;const [a,b]=ip.split('.').map(Number);return !(a===0||a===10||a===127||a>=224||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&(b===168||b===0)||a===100&&b>=64&&b<=127||a===198&&(b===18||b===19)||a===192&&b===2||a===198&&b===51||a===203&&b===0);
}
export function normalizeUrl(value){let url;try{url=new URL(/^[a-z]+:/i.test(value)?value:'https://'+value);}catch{throw Error('Enter a valid public website URL');}if(!['https:','http:'].includes(url.protocol)||url.username||url.password||url.port&&!['80','443'].includes(url.port)||!url.hostname.includes('.')||/\.(local|internal|localhost)$/i.test(url.hostname)||url.hostname==='localhost'||isIP(url.hostname.replace(/[\[\]]/g,'')))throw Error('Use a public website hostname, without credentials or a custom port');url.hash='';url.search='';return url.href;}
const clean=s=>String(s||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');
export const number=value=>{const s=String(value??'').replace(/[,%\s]/g,'');return s!==''&&Number.isFinite(Number(s))?Number(s):null;};
export function parseUpload(text,kind){
 if(!['gsc','ga4'].includes(kind))throw Error('Choose GSC or GA4 for the CSV');if(Buffer.byteLength(text)>5e6)throw Error('CSV files must be under 5 MB');
 const records=parse(text,{bom:true,skip_empty_lines:true,comment:'#',comment_no_infix:true,relax_column_count:true});if(records.length<2)throw Error('CSV needs a header and at least one row');
 const headers=records[0].map(x=>String(x).trim());if(new Set(headers).size!==headers.length||headers.some(x=>!x))throw Error('CSV headers must be nonempty and unique');if(records.length>50001)throw Error('CSV limit is 50,000 rows');
 const find=names=>headers.find(h=>names.includes(clean(h)));const metrics=kind==='gsc'?{clicks:find(['clicks','totalclicks']),impressions:find(['impressions','totalimpressions']),ctr:find(['ctr','averagectr']),position:find(['position','averageposition'])}:{sessions:find(['sessions']),users:find(['activeusers','totalusers','users']),views:find(['views','screenpageviews','pageviews']),engagementRate:find(['engagementrate'])};
 if(!Object.values(metrics).some(Boolean))throw Error(kind==='gsc'?'GSC CSV needs Clicks or Impressions columns':'GA4 CSV needs Sessions, Active users or Views columns');
 const dimension=find(kind==='gsc'?['toppages','page','url','topqueries','query','date']:['pagepathandscreenclass','pagepath','landingpage','landingpagequerystring','sessiondefaultchannelgroup','sessionprimarychannelgroup','sessionsource','date']);
 const rows=records.slice(1).map(values=>Object.fromEntries(headers.map((h,i)=>[h,values[i]??''])));const invalid=rows.filter(r=>Object.values(metrics).filter(Boolean).some(h=>number(r[h])===null)).length;
 return {rows,metadata:{kind,headers,metrics,dimension:dimension||headers[0],rowCount:rows.length,invalidNumericRows:invalid,scope:'Uploaded export; date range and filtering are those of the original file',parserVersion:1}};
}
export function propertyMatches(property,url){const u=new URL(url);if(property.startsWith('sc-domain:')){const host=property.slice(10);return u.hostname===host||u.hostname.endsWith('.'+host);}try{const p=new URL(property);return p.origin===u.origin&&u.pathname.startsWith(p.pathname);}catch{return false;}}
