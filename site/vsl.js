// Read-only release status: the landing page never opens checkout automatically.
const notes=document.querySelectorAll('[data-release-note]');
fetch('/api/app/config').then(r=>{if(!r.ok)throw Error('Config unavailable');return r.json()}).then(c=>{
 if(c.liveBillingEnabled===true&&c.mode==='live')notes.forEach(n=>n.textContent='One report over seven days. Your selected monthly plan renews after the trial unless you cancel.');
 else notes.forEach(n=>n.textContent='Hosted beta. Trial checkout is in sandbox mode for invited accounts. No live charges.');
}).catch(()=>notes.forEach(n=>n.textContent='Trial availability is confirmed in your workspace before checkout.'));
