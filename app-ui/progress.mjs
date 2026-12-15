import '../site/premium-ui.js';
const icons={moz:['moz.png','Moz'],serpstat:['serpstat.png','Serpstat'],dataforseo:['dataforseo.png','DataForSEO'],seranking:['se-ranking.png','SE Ranking'],cloro:['cloro.png','Cloro'],crawl4ai:['crawl4ai.png','Crawl4AI'],serper:['serper.png','Serper'],localfalcon:['local-falcon.png','Local Falcon'],tomba:['tomba.png','Tomba'],gsc:['google-search-console.png','Google Search Console'],ga4:['google-analytics.png','Google Analytics 4']};
export function progressIdentity(progress={}){
 const label=String(progress.current||'Preparing your report'),key=String(progress.key||''),text=label.toLowerCase();
 let icon=icons[progress.source];
 if(/chatgpt/.test(key+' '+text))icon=['ai-openai.svg','ChatGPT'];
 else if(/gemini/.test(key+' '+text))icon=['ai-gemini-color.svg','Gemini'];
 else if(/perplexity/.test(key+' '+text))icon=['ai-perplexity-color.svg','Perplexity'];
 else if(/claude|narrative|draft copy|services and search context/.test(key+' '+text))icon=['ai-claude-color.svg','Claude'];
 else if(/aimode|google ai mode/.test(key+' '+text))icon=icons.cloro;
 if(!icon){
  const matches=[[/authority benchmark/, 'moz'],[/domain keyword|backlink summary|related keyword|keyword demand/,'serpstat'],[/ranking keywords|lighthouse|backlink intersection/,'dataforseo'],[/referring domains|anchor text/,'seranking'],[/advertiser/,'crawl4ai'],[/video|local pack|review sample/,'serper'],[/maps grid/,'localfalcon'],[/published contacts/,'tomba'],[/search console|sitemap|index inspection/,'gsc'],[/analytics/,'ga4'],[/google results|comparison candidates|community discussion/,'crawl4ai']];
  const match=matches.find(([pattern])=>pattern.test(text));if(match)icon=icons[match[1]];
 }
 return {label,src:icon?'/site/providers/'+icon[0]:'/site/mark.svg',name:icon?.[1]||'SEO GEO GO',key:[progress.phase,progress.key,label].join(':')};
}
// Keep this panel mounted across polling so idle motion never restarts every five seconds.
export function renderProgress(root,progress={}){
 if(!root.querySelector('#auditProgress'))root.innerHTML='<section class="panel audit-progress" id="auditProgress"><h3 class="panel-title">Your twelve-step audit is collecting</h3><span class="audit-progress-status" aria-live="polite"></span><div class="progress-stage" role="status" aria-live="polite" aria-atomic="true"></div><progress hidden aria-label="Source calls completed"></progress><div class="ui-progress-meter"></div><p class="panel-subtitle progress-count"></p></section>';
 const host=root.querySelector('.progress-stage'),identity=progressIdentity(progress),bar=root.querySelector('progress');
 window.SEOGEO_UI.setStatus(root.querySelector('.audit-progress-status'),progress.status||'running');bar.max=Number(progress.total)||1;bar.value=Number(progress.done)||0;window.SEOGEO_UI.updateSegment(root.querySelector('.ui-progress-meter'),Number(progress.done)||0,Number(progress.total)||0);
 root.querySelector('.progress-count').textContent=`${Number(progress.done)||0} of ${progress.total||'the planned'} source calls completed. Your previous snapshots are preserved.`;
 if(host.dataset.stage===identity.key)return;
 host.dataset.stage=identity.key;
 const previous=host.querySelector('.progress-current');
 const row=document.createElement('div');row.className='progress-current';
 const label=document.createElement('p');label.className='hero-sub progress-label';label.textContent=identity.label;
 const holder=document.createElement('span');holder.className='progress-logo-float';
 const img=document.createElement('img');img.className='progress-source-logo';img.width=34;img.height=34;img.alt='';img.title=identity.name;img.src=identity.src;img.decoding='async';
 holder.append(img);row.append(label,holder);host.append(row);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(previous){previous.classList.remove('progress-current');previous.classList.add('progress-previous');previous.setAttribute('aria-hidden','true');if(reduced)previous.remove();else previous.animate([{opacity:1,translate:'0px 0px'},{opacity:0,translate:'0px -10px'}],{duration:340,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.then(()=>previous.remove()).catch(()=>previous.remove());}
 if(!reduced)row.animate([{opacity:0,translate:'0px 12px'},{opacity:1,translate:'0px 0px'}],{duration:650,delay:previous?100:0,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
}
