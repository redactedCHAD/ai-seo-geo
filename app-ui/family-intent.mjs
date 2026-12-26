const key='seogeogo.family-invite.v1';
export function familyIntent(url,storage,clock=Date.now()){
 const parsed=new URL(url),token=new URLSearchParams(parsed.hash.slice(1)).get('invite');
 if(parsed.searchParams.get('invite')==='family'&&/^[a-f0-9]{64}$/.test(token||'')){const value={token,savedAt:clock};try{storage?.setItem(key,JSON.stringify(value));}catch{}return value;}
 try{const value=JSON.parse(storage?.getItem(key)||'null');if(value&&/^[a-f0-9]{64}$/.test(value.token)&&Number.isFinite(value.savedAt)&&clock-value.savedAt>=0&&clock-value.savedAt<7*86400000)return value;storage?.removeItem(key);}catch{}
 return null;
}
