import fs from 'node:fs/promises';
import path from 'node:path';

const contact='dyorapperal@gmail.com';
const pages={
 terms:{title:'Terms and report scope',sections:[
  ['Current access','SEO GEO GO is a hosted beta. The saved sample can be viewed without an account. The temporary friends-and-family invitation gives an eligible verified account one report over seven days without a card or automatic renewal. Sandbox checkout is for invited testers; live billing is off.'],
  ['Reports and credits','A full report or refresh uses one report credit when the accepted research plan starts. Reports can be partial if a provider fails or a field is unavailable. The dashboard records the available evidence and gaps. Results are research and working recommendations for human review, not a promise of rankings, traffic or revenue.'],
  ['Your inputs and access','Use only sites, uploaded data and connected Google properties you are authorized to provide. Keep account credentials private. A refresh creates a separate stored snapshot; it does not overwrite a prior completed report.'],
  ['Planned paid offer','The proposed Solo plan is $99 per month for four reports or refreshes and Agency is $249 per month for twenty. The proposed card-required trial is one report over seven days. These prices and paid terms are shown for review; no live subscription is currently offered. Subscription terms will be finalized before live checkout.'],
  ['Support','For a report, account, access or billing question, email the address below. Include your account email and report date; do not send passwords, card numbers or private source exports by email.']
 ]},
 refunds:{title:'Cancellation and report credits',sections:[
  ['Current beta','Live charging is disabled. The friends-and-family invitation has no card, charge or automatic renewal. Sandbox checkout does not create a live payment.'],
  ['Planned paid subscriptions','The planned seven-day trial includes one report, requires a card and is intended to renew into the selected monthly plan unless canceled before the trial ends. A completed report or refresh consumes one credit. Paid cancellation stops future renewal; the exact access end date and remaining-credit treatment must be shown in the account and checkout before launch.'],
  ['Partial or unusable reports','A partial report can still contain useful findings. Provider gaps are disclosed in the report. The final credit restoration and refund rules for unusable delivery or duplicate charges are still under review. Contact support for manual resolution while this policy is finalized. No automatic refund promise is made here.']
 ]},
 support:{title:'Support and account requests',sections:[
  ['Contact','Email support for help with an account, report, subscription, cancellation or data request. Include the sign-in email, website domain and report date when relevant. Do not send passwords, payment details or private exports.'],
  ['Report issue','If a source failed or a finding appears wrong, share the finding title and source label. We can inspect the retained evidence and identify whether the report is partial, recoverable or needs a credit review.'],
  ['Saved research deletion','The account control can request deletion of saved reports, snapshots, evidence and uploaded CSVs after its cancellation window. This does not itself close the sign-in account or cancel a subscription. Ask support separately about account closure, connected properties or billing records.']
 ]}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function buildCommercialPages(out){
 for(const [route,page] of Object.entries(pages)){
  const dir=path.join(out,route);await fs.mkdir(dir,{recursive:true});
  const body=page.sections.map(([heading,text])=>`<section><h2>${esc(heading)}</h2><p>${esc(text)}</p></section>`).join('');
  await fs.writeFile(path.join(dir,'index.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(page.title)} · SEO GEO GO</title><link rel="icon" href="/site/mark.svg"><style>@font-face{font-family:DM;src:url('/site/dm-sans.woff2')}*{box-sizing:border-box}body{margin:0;background:#f4f0e5;color:#191a17;font:17px/1.7 DM,Arial,sans-serif}main{width:min(800px,calc(100% - 40px));margin:auto;padding:32px 0 90px}nav{display:flex;align-items:center;justify-content:space-between;gap:15px;border-bottom:1px solid #cfc9bb;padding-bottom:20px}nav img{width:185px}a{color:inherit;text-underline-offset:4px}h1{font-size:clamp(42px,6vw,72px);line-height:1.03;letter-spacing:-.05em;margin:65px 0 25px}h2{font-size:25px;letter-spacing:-.03em;margin:0 0 8px}section{padding:26px 0;border-top:1px solid #cfc9bb}p{margin:0;color:#555449}footer{border-top:1px solid #cfc9bb;padding-top:24px;display:flex;gap:18px;flex-wrap:wrap;font-size:14px}@media(max-width:500px){nav img{width:150px}}</style></head><body><main><nav><a href="/"><img src="/site/wordmark.svg" alt="SEO GEO GO"></a><a href="/app/report.html?sample=distropixel">Explore sample ↗</a></nav><h1>${esc(page.title)}</h1><p style="margin-bottom:42px">Hosted beta information · Updated December 27, 2026</p>${body}<footer><a href="mailto:${contact}">${contact}</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/refunds/">Cancellation</a><a href="/support/">Support</a></footer></main></body></html>`);
 }
}
