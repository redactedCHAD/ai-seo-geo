export function betaTester(email){
 const normalize=value=>{const [local,host]=String(value||'').trim().toLowerCase().split('@');return host==='gmail.com'?local.split('+')[0]+'@'+host:local+'@'+host;};
 return (process.env.RESEARCH_BETA_EMAILS||'').split(',').filter(Boolean).some(x=>normalize(x)===normalize(email));
}
