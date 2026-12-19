const key='seogeogo:trial-entry';
export function trialEntry(search,storage,now=Date.now()){
 try{
  const params=new URLSearchParams(search);
  if(params.get('intent')==='trial'){
   const entry={plan:params.get('plan')==='agency'?'agency':'solo',at:now};
   try{storage.setItem(key,JSON.stringify(entry));}catch{}
   return entry;
  }
  const entry=JSON.parse(storage.getItem(key)||'null');
  if(entry&&['solo','agency'].includes(entry.plan)&&Number.isFinite(entry.at)&&entry.at<=now&&now-entry.at<86400000)return entry;
  storage.removeItem(key);
 }catch{}
 return null;
}
