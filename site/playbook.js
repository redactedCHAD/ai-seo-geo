(() => {
 const sourceSteps = window.SOURCE_STEPS = {
  'google-search-console':[1,2,8,9], 'google-analytics':[1,11], moz:[4], serpstat:[3,4],
  dataforseo:[2,3,4,5], 'se-ranking':[4,9], cloro:[5], crawl4ai:[3,12],
  serper:[5,12], 'local-falcon':[5], tomba:[12], google:[2,3,5], meta:[10,12], chatgpt:[5], claude:[5,6,7], reddit:[12], youtube:[12], treg:Array.from({length:12},(_,i)=>i+1)
 };
 const steps = [
  ['Baseline','Understand your starting point.','Read Search Console clicks, impressions and queries alongside Analytics traffic and recorded AI referrals. Separate branded demand from discovery.','A baseline worth comparing.','step1'],
  ['Technical health','Make the site easier to reach.','Check indexation, canonicals, crawl and bot access. Add mobile and desktop Lighthouse evidence to prioritize the fixes that matter.','A ranked technical fix list.','step2'],
  ['Keyword intelligence','Find the demand behind the query.','Combine search demand, intent and difficulty with live result-page evidence. Look for attainable topics and gaps in competitor coverage.','A focused opportunity shortlist.','step3'],
  ['Authority & competitors','See where the market has an edge.','Compare authority estimates, referring domains, anchor patterns and backlink intersections. Keep third-party estimates separate from Google metrics.','A competitive evidence map.','step4'],
  ['AI & local visibility','Look beyond a blue link.','Inspect prompts, answers, brand mentions and cited URLs. Compare local pack reviews and a nine-point Maps grid for neighborhood context.','Answer and local visibility evidence.','step5'],
  ['Content brief','Give the next page a clear job.','Turn the research into a target, an outline, questions to answer and evidence requirements. Give the writer an explicit purpose.','A brief ready for review.','step67'],
  ['Draft guardrails','Keep the facts attached.','Use the brief to shape a draft. Mark missing owner inputs and unsupported facts [NEED] so a confident sentence never substitutes for proof.','A draft with visible evidence gaps.','step67'],
  ['Content refresh','Revisit pages losing momentum.','Compare Search Console periods to surface decline and striking-distance opportunities. Prioritize useful updates against the saved baseline.','A prioritized refresh queue.','step8'],
  ['Internal links / Pathworthy','Connect the right pages.','Review source context, destination relevance and existing link coverage. Pathworthy is the sibling product for deeper internal-link decisions.','An internal-link plan for human review.','step9'],
  ['Publish checks','Review before anything goes live.','Check facts, metadata, canonical targets and implementation instructions. Keep owner approval in the workflow; these examples publish no changes.','An implementation checklist.','step1012'],
  ['Measurement','Know what to compare next.','Define the baseline, the implementation date and the next comparison window. Revisit search and Analytics signals without promising attribution.','A measurement plan.','step1012'],
  ['Outreach & community','Take the plan beyond your site.','Research relevant contacts, competitor ads, video results and community opportunities. Prepare pitches for review; the workflow sends no messages.','Research and outreach drafts.','step1012']
 ];
 const phases=['01 / Establish the evidence','02 / Find the direction','03 / Shape the work','04 / Review, measure, distribute'];
 document.getElementById('playbookGrid').innerHTML=steps.map(([name,title,body,output,tab],i)=>`${i%3===0?`<div class="playbook-phase"><span>${phases[i/3]}</span><i></i></div>`:''}<article class="playbook-step" id="playbook-step-${i+1}" tabindex="-1" data-step="${i+1}"><div class="playbook-step-top"><span class="playbook-number">${String(i+1).padStart(2,'0')}</span><span>${name}</span><span class="match-marker" aria-label="Related to selected source">↙</span></div><h3>${title}</h3><p>${body}</p><div class="playbook-output"><span>OUTPUT</span>${output}</div><a class="playbook-action" href="/dashboard/?site=seolittleton&tab=${tab}">See saved evidence <span aria-hidden="true">↗</span></a>${i===8?'<a class="pathworthy-link" href="https://pathworthy.netlify.app">Explore Pathworthy ↗</a>':''}</article>`).join('');
 const status=document.getElementById('playbookSelection'),clear=document.getElementById('clearSource');
 function reset(){document.querySelectorAll('.playbook-step').forEach(card=>card.classList.remove('is-related'));status.textContent='A connected process, from baseline to next move.';clear.hidden=true;document.getElementById('relatedSteps').replaceChildren();}
 window.followAuditSource=(id,name)=>{
  document.getElementById("playbookDetails").open=true;
  const selected=sourceSteps[id]||[];
  document.querySelectorAll('.playbook-step').forEach(card=>card.classList.toggle('is-related',selected.includes(Number(card.dataset.step))));
  status.textContent=`Following ${name} · ${selected.length===12?'all twelve steps':selected.length+' related '+(selected.length===1?'step':'steps')}`;
  document.getElementById('relatedSteps').innerHTML=selected.map(n=>`<a href="#playbook-step-${n}" aria-label="Go to step ${n}">${String(n).padStart(2,'0')}</a>`).join('');clear.hidden=false;
 };
 clear.addEventListener('click',reset);
 if(/^#playbook-step-\d+$/.test(location.hash))document.getElementById('playbookDetails').open=true;
 // Native anchors retain shareable URLs. Focus follows the visual scroll for keyboard users.
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#playbook-step-"]');if(!link)return;
  const card=document.getElementById(link.hash.slice(1));if(card){document.getElementById("playbookDetails").open=true;card.focus({preventScroll:true});}
 });
})();
