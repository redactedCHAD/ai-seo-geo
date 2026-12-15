/*! SEO GEO GO adaptations of Interior interaction patterns.
MIT License

Copyright (c) 2026 ozzy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
 const UI=window.SEOGEO_UI={},esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const format=n=>Number(n).toLocaleString(undefined,{maximumFractionDigits:1});
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let serial=0;
 UI.normalisePoints=(rows,metric='impressions')=>rows.map(r=>({label:String(r.label??r.date??r.keys?.[0]??''),value:r.value??r[metric]})).filter(r=>r.label&&r.value!==null&&r.value!==undefined&&Number.isFinite(Number(r.value))&&Number(r.value)>=0).map(r=>({...r,value:Number(r.value)})).sort((a,b)=>a.label.localeCompare(b.label));
 UI.calendarPoints=rows=>{
  if(!rows.length)return [];const values=new Map(rows.map(r=>[r.label,r.value])),start=Date.parse(rows[0].label+'T00:00:00Z'),end=Date.parse(rows.at(-1).label+'T00:00:00Z');
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||end-start>366*86400000)return rows;
  const days=[];for(let t=start;t<=end;t+=86400000){const label=new Date(t).toISOString().slice(0,10);days.push({label,value:values.has(label)?values.get(label):null});}return days;
 };
 UI.segment=(value,max,label='Source calls completed')=>{
  const known=Number.isFinite(Number(max))&&Number(max)>0&&value!==null&&Number.isFinite(Number(value)),ratio=known?Math.max(0,Math.min(1,Number(value)/Number(max))):0;
  return `<div class="ui-segment" data-ui-segment data-value="${known?Number(value):''}" data-max="${known?Number(max):''}" ${known?`role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${Number(max)}" aria-valuenow="${Math.min(Number(max),Math.max(0,Number(value)))}" aria-valuetext="${esc(value+' of '+max+'; '+Math.round(ratio*100)+'%')}"`:`role="status" aria-label="${esc(label)}: total not available"`}><div class="ui-segment-head"><span>${esc(label)}</span><strong>${known?esc(value+' / '+max):'Preparing…'}</strong></div><div class="ui-segment-track" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i class="${known&&i<Math.round(ratio*28)?'is-filled':''}" style="--i:${i}"></i>`).join('')}</div></div>`;
 };
 UI.updateSegment=(host,value,max,label='Source calls completed')=>{
  const known=Number.isFinite(Number(max))&&Number(max)>0&&Number.isFinite(Number(value));
  if(!host.querySelector('.ui-segment')){host.innerHTML=UI.segment(value,max,label);return;}
  const root=host.querySelector('.ui-segment'),count=known?Math.round(Math.max(0,Math.min(1,Number(value)/Number(max)))*28):0;
  root.querySelector('strong').textContent=known?value+' / '+max:'Preparing…';root.querySelector('.ui-segment-head>span').textContent=label;
  root.querySelectorAll('i').forEach((segment,i)=>segment.classList.toggle('is-filled',i<count));
  root.setAttribute('role',known?'meter':'status');root.setAttribute('aria-label',label);
  for(const [name,val]of Object.entries({'aria-valuemin':known?0:null,'aria-valuemax':known?max:null,'aria-valuenow':known?Math.max(0,Math.min(value,max)):null,'aria-valuetext':known?value+' of '+max+' completed':null}))if(val===null)root.removeAttribute(name);else root.setAttribute(name,val);
 };
 UI.quota=(used,max,unlimited=false)=>{
  const known=!unlimited&&Number.isFinite(max)&&max>0&&Number.isFinite(used),share=known?Math.max(0,Math.min(1,used/max)):0,left=known?Math.max(0,max-used):0,state=!known?'neutral':share>=.9?'critical':share>=.7?'warning':'healthy';
  return `<div class="ui-quota ${state}" data-ui-quota="${known?share:''}" ${known?`role="meter" aria-label="Report credits used" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(max,Math.max(0,used))}" aria-valuetext="${used} of ${max} used; ${left} left"`:'role="group" aria-label="'+(unlimited?'Unlimited report credits':'No active report credits')+'"'}><div class="ui-quota-dial"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ui-quota-track" cx="50" cy="50" r="40"/><circle class="ui-quota-arc" cx="50" cy="50" r="40" pathLength="100" style="--quota:${share*100}"/></svg><strong>${unlimited?'∞':known?Math.round(share*100)+'%':'—'}</strong></div><div><span class="ui-quota-label">Report credits</span><strong>${unlimited?'Unlimited':known?format(left)+' remaining':'No active allowance'}</strong><small>${unlimited?'Super-user access':known?format(used)+' of '+format(max)+' used · '+(state==='critical'?'Almost used':state==='warning'?'Running low':'Available'):'Choose a plan when you’re ready.'}</small></div></div>`;
 };
 UI.sparkBars=(data,label='Daily search impressions',unit='impressions')=>{
  const points=UI.normalisePoints(data);if(!points.length)return '<p class="ui-empty">No date-grain evidence is included in this report.</p>';
  const max=Math.max(1,...points.map(p=>p.value)),total=points.reduce((n,p)=>n+p.value,0),id='spark-'+(++serial);
  return `<div class="ui-spark" data-ui-chart="spark" data-label="${esc(label)}" data-unit="${esc(unit)}" data-total="${total}"><div class="ui-chart-readout"><span data-ui-read-label>${esc(label)}</span><strong data-ui-read-value>${format(total)} ${esc(unit)}</strong></div><div class="ui-spark-plot" tabindex="0" role="slider" aria-label="${esc(label)}; one bar per observed day" aria-valuemin="0" aria-valuemax="${points.length-1}" aria-valuenow="${points.length-1}" aria-valuetext="${esc(points.at(-1).label+': '+points.at(-1).value+' '+unit)}">${points.map((p,i)=>`<span class="ui-spark-column" data-point="${i}" data-label="${esc(p.label)}" data-value="${p.value}" style="--bar:${p.value/max};--i:${i}" aria-hidden="true"><i></i></span>`).join('')}<span class="ui-spark-plate" aria-hidden="true"></span></div><div class="ui-chart-legend"><span>${esc(points[0].label)}</span><span>1 bar = 1 observed day</span><span>${esc(points.at(-1).label)}</span></div><details class="ui-data-table"><summary>Read the daily values</summary><table><caption>${esc(label)}</caption><thead><tr><th>Date</th><th>${esc(unit)}</th></tr></thead><tbody>${points.map(p=>`<tr><td>${esc(p.label)}</td><td>${format(p.value)}</td></tr>`).join('')}</tbody></table></details></div>`;
 };
 UI.heatCells=(data,label='Search activity by day',unit='impressions')=>{
  const days=UI.calendarPoints(UI.normalisePoints(data));if(!days.length)return '<p class="ui-empty">Connect Search Console or upload a date-grain export to show daily activity.</p>';
  const peak=Math.max(1,...days.map(d=>d.value||0)),total=days.reduce((n,d)=>n+(d.value||0),0),id='heat-'+(++serial);
  return `<div class="ui-heat" data-ui-chart="heat" data-label="${esc(label)}" data-unit="${esc(unit)}" data-total="${total}"><div class="ui-chart-readout"><span data-ui-read-label>${esc(label)}</span><strong data-ui-read-value>${format(total)} ${esc(unit)}</strong></div><div class="ui-heat-scroll"><div class="ui-heat-grid" tabindex="0" role="grid" aria-label="${esc(label)}; columns are weeks" aria-rowcount="7" aria-colcount="${Math.ceil(days.length/7)}" style="--columns:${Math.ceil(days.length/7)}">${Array.from({length:7},(_,row)=>`<span role="row" class="ui-heat-row">${days.map((d,i)=>i%7!==row?'':`<span id="${id}-${i}" role="gridcell" aria-rowindex="${row+1}" aria-colindex="${Math.floor(i/7)+1}" aria-selected="false" data-point="${i}" data-label="${esc(d.label)}" data-value="${d.value??''}" aria-label="${esc(d.label+': '+(d.value===null?'No observation':d.value+' '+unit))}" class="ui-heat-cell ${d.value===null?'is-missing':''}" style="grid-row:${row+1};grid-column:${Math.floor(i/7)+1};--level:${d.value===null?0:d.value===0?0:Math.max(1,Math.ceil(d.value/peak*4))};--i:${Math.floor(i/7)+row}"></span>`).join('')}</span>`).join('')}</div></div><div class="ui-heat-legend"><span>Less</span>${[0,1,2,3,4].map(n=>`<i style="--level:${n}" aria-hidden="true"></i>`).join('')}<span>More</span><span class="ui-missing-key">Hatched = not observed</span></div></div>`;
 };
 UI.searchCards=rows=>{
  const points=UI.normalisePoints(rows);if(!points.length)return '';
  return `<div class="ui-evidence-grid"><section class="panel ui-data-panel"><h3 class="panel-title">Search at a glance</h3><p class="panel-subtitle">Last ${Math.min(28,points.length)} observed days · Search Console</p>${UI.sparkBars(points.slice(-28))}</section><section class="panel ui-data-panel"><h3 class="panel-title">The daily pattern</h3><p class="panel-subtitle">Recorded impressions · missing dates stay unobserved</p>${UI.heatCells(points)}</section></div>`;
 };
 UI.accountQuota=account=>{const root=document.getElementById('accountQuota');if(!root)return;const max=account.credits.reduce((n,g)=>n+g.amount,0),used=account.credits.reduce((n,g)=>n+g.used,0),key=[max,used,account.isAdmin].join(':');if(root.dataset.quotaKey===key)return;root.dataset.quotaKey=key;root.innerHTML=UI.quota(used,max,account.isAdmin);};
 function animate(node,frames,options={}){if(reduced())return null;return node.animate(frames,{duration:260,easing:'cubic-bezier(.22,1,.36,1)',...options});}
 const focusable='button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex="0"]';
 let closeOverlay=null;
 function closeCurrent(restore=false){closeOverlay?.(restore);}
 function place(panel,trigger){
  const anchor=trigger.getBoundingClientRect(),box=panel.getBoundingClientRect(),padding=10,gap=9,bottom=innerHeight-anchor.bottom-gap-padding,top=anchor.top-gap-padding,below=bottom>=Math.min(box.height,216)||bottom>=top;
  panel.style.maxHeight=Math.max(48,Math.min(360,below?bottom:top))+'px';
  const height=Math.min(box.height,Math.max(48,below?bottom:top));
  panel.style.left=Math.max(padding,Math.min(innerWidth-box.width-padding,anchor.left))+'px';panel.style.top=(below?anchor.bottom+gap:Math.max(padding,anchor.top-gap-height))+'px';panel.style.transformOrigin=Math.max(10,Math.min(box.width-10,anchor.left+anchor.width/2-parseFloat(panel.style.left)))+'px '+(below?'top':'bottom');panel.dataset.side=below?'bottom':'top';
 }
 UI.popover=trigger=>{
  if(trigger.getAttribute('aria-expanded')==='true'){closeCurrent(true);return;}
  closeCurrent();const panel=document.createElement('div'),id='ui-popover-'+(++serial);panel.id=id;panel.className='ui-popover ui-overlay';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',trigger.dataset.uiTitle||'About this feature');panel.tabIndex=-1;
  const title=document.createElement('strong'),text=document.createElement('p'),close=document.createElement('button');title.textContent=trigger.dataset.uiTitle||'About this feature';text.textContent=trigger.dataset.uiPopover||'';close.type='button';close.className='ui-overlay-close';close.textContent='Got it';panel.append(title,text,close);
  (trigger.closest('dialog')||document.body).append(panel);trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',id);place(panel,trigger);animate(panel,[{opacity:0,transform:'translateY(5px) scale(.97)'},{opacity:1,transform:'translateY(0px) scale(1)'}]);panel.focus({preventScroll:true});
  const follow=()=>place(panel,trigger),outside=event=>{if(!panel.contains(event.target)&&!trigger.contains(event.target))closeCurrent();},key=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeCurrent(true);}},blur=event=>{if(!panel.contains(event.target)&&event.target!==trigger)closeCurrent();};
  closeOverlay=restore=>{closeOverlay=null;trigger.setAttribute('aria-expanded','false');panel.remove();document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',key,true);document.removeEventListener('focusin',blur);window.removeEventListener('scroll',follow,true);window.removeEventListener('resize',follow);if(restore&&trigger.isConnected)trigger.focus({preventScroll:true});};
  close.addEventListener('click',()=>closeCurrent(true));document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',key,true);document.addEventListener('focusin',blur);window.addEventListener('scroll',follow,true);window.addEventListener('resize',follow);
 };
 function dropdown(select){
  if(select.dataset.uiReady)return;select.dataset.uiReady='true';const wrap=document.createElement('span');wrap.className='ui-dropdown';select.before(wrap);wrap.append(select);select.classList.add('ui-native-select');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  const trigger=document.createElement('button');trigger.type='button';trigger.className='ui-dropdown-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');wrap.append(trigger);
  const label=()=>select.getAttribute('aria-label')||select.labels?.[0]?.textContent?.trim()||'Choose an option';
  const sync=()=>{const text=select.selectedOptions[0]?.textContent||'Choose an option';if(trigger.textContent!==text+' ⌄')trigger.textContent=text+' ⌄';trigger.disabled=select.disabled;trigger.setAttribute('aria-label',label()+': '+text);};select.addEventListener('change',sync);wrap._uiSync=sync;sync();
  function open(){if(select.disabled)return;if(trigger.getAttribute('aria-expanded')==='true'){closeCurrent(true);return;}closeCurrent();const panel=document.createElement('div'),list=document.createElement('div'),id='ui-options-'+(++serial),options=Array.from(select.options);panel.className='ui-dropdown-panel ui-overlay';list.className='ui-options';list.id=id;list.role='listbox';list.tabIndex=0;list.setAttribute('aria-label',label());panel.append(list);(select.closest('dialog')||document.body).append(panel);trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',id);
   const plate=document.createElement('span');plate.className='ui-option-plate';plate.setAttribute('aria-hidden','true');list.append(plate);
   const rows=options.map((option,i)=>{const row=document.createElement('div');row.className='ui-option';row.role='option';row.id=id+'-'+i;row.setAttribute('aria-selected',String(option.selected));row.setAttribute('aria-disabled',String(option.disabled));row.textContent=option.textContent;row.addEventListener('pointermove',()=>{if(!option.disabled)setActive(i);});row.addEventListener('click',()=>commit(i));list.append(row);return row;});
   if(!rows.length){list.textContent='No options available';list.removeAttribute('tabindex');}
   let active=options.findIndex(o=>o.selected&&!o.disabled);if(active<0)active=options.findIndex(o=>!o.disabled);let search='',searchAt=0;
   function setActive(i){if(i<0||options[i]?.disabled)return;active=i;list.setAttribute('aria-activedescendant',rows[i].id);rows.forEach((r,n)=>r.classList.toggle('is-active',i===n));plate.style.translate='0px '+rows[i].offsetTop+'px';plate.style.height=rows[i].offsetHeight+'px';rows[i].scrollIntoView({block:'nearest'});}
   function commit(i){if(!options[i]||options[i].disabled)return;const value=options[i].value;closeCurrent(true);if(select.value!==value){select.value=value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));}sync();}
   const outside=event=>{if(!panel.contains(event.target)&&!wrap.contains(event.target))closeCurrent();},follow=()=>place(panel,trigger),blur=()=>closeCurrent(),focus=event=>{if(!panel.contains(event.target)&&!wrap.contains(event.target))closeCurrent();};
   closeOverlay=restore=>{closeOverlay=null;trigger.setAttribute('aria-expanded','false');panel.remove();document.removeEventListener('pointerdown',outside,true);document.removeEventListener('focusin',focus);window.removeEventListener('scroll',follow,true);window.removeEventListener('resize',follow);window.removeEventListener('blur',blur);if(restore&&trigger.isConnected)trigger.focus({preventScroll:true});};
   list.addEventListener('keydown',event=>{let next=active;const enabled=options.map((o,i)=>o.disabled?-1:i).filter(i=>i>=0);if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeCurrent(true);return;}if(event.key==='Tab'){closeCurrent(true);return;}if(['Enter',' '].includes(event.key)){event.preventDefault();commit(active);return;}if(event.key==='Home')next=enabled[0];else if(event.key==='End')next=enabled.at(-1);else if(event.key==='ArrowDown'||event.key==='ArrowUp'){const n=enabled.indexOf(active);next=enabled[Math.max(0,Math.min(enabled.length-1,n+(event.key==='ArrowDown'?1:-1)))];}else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey){const now=performance.now();search=now-searchAt>700?event.key:search+event.key;searchAt=now;next=options.findIndex(o=>!o.disabled&&o.textContent.toLowerCase().startsWith(search.toLowerCase()));}else return;event.preventDefault();setActive(next);});
   place(panel,trigger);animate(panel,[{opacity:0,transform:'translateY(5px) scale(.98)'},{opacity:1,transform:'translateY(0px) scale(1)'}]);setActive(active);list.focus({preventScroll:true});document.addEventListener('pointerdown',outside,true);document.addEventListener('focusin',focus);window.addEventListener('scroll',follow,true);window.addEventListener('resize',follow);window.addEventListener('blur',blur);
  }
  trigger.addEventListener('click',open);trigger.addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();open();}});select.labels?.forEach(label=>label.addEventListener('click',event=>{if(event.target===label){event.preventDefault();trigger.focus();}}));
 }
 function springSwitch(input){
  if(input.dataset.uiReady)return;input.dataset.uiReady='true';input.classList.add('ui-spring-switch');input.setAttribute('role','switch');
  let drag=null,suppress=false;
  const commit=value=>{if(input.checked!==value){input.checked=value;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}};
  input.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)&&!input.disabled){event.preventDefault();commit(event.key==='ArrowRight');}});
  input.addEventListener('pointerdown',event=>{if(input.disabled||event.button!==0)return;drag={x:event.clientX,lastX:event.clientX,time:performance.now(),velocity:0,moved:false,start:input.checked};input.setPointerCapture(event.pointerId);});
  input.addEventListener('pointermove',event=>{if(!drag)return;const dx=event.clientX-drag.x,now=performance.now();drag.velocity=(event.clientX-drag.lastX)/Math.max(1,now-drag.time);drag.time=now;drag.lastX=event.clientX;if(Math.abs(dx)>3)drag.moved=true;if(drag.moved){const x=(drag.start?20:0)+dx;input.style.setProperty('--switch-x',Math.max(-3,Math.min(23,x))+'px');input.dataset.dragging='true';}});
  input.addEventListener('pointerup',event=>{if(!drag)return;const d=drag;drag=null;delete input.dataset.dragging;input.style.removeProperty('--switch-x');if(d.moved){suppress=true;const x=(d.start?20:0)+event.clientX-d.x;const next=Math.abs(d.velocity)>.35?d.velocity>0:x>10;commit(next);input._uiDragValue=next;}});
  input.addEventListener('click',event=>{if(suppress){event.preventDefault();suppress=false;queueMicrotask(()=>{input.checked=input._uiDragValue;});}});
  input.addEventListener('pointercancel',()=>{drag=null;delete input.dataset.dragging;input.style.removeProperty('--switch-x');});
 }
 UI.bindHold=(button,{onConfirm,description=()=> 'Start the reviewed audit using one report credit.',duration=1200}={})=>{
  if(button.dataset.uiHold)return;button.dataset.uiHold='true';button.classList.add('ui-hold');const hint=document.createElement('span');hint.id='hold-hint-'+(++serial);hint.className='ui-hold-hint';hint.textContent='Hold for 1.2 seconds · release to cancel';button.setAttribute('aria-describedby',hint.id);button.after(hint);const alternative=document.createElement('button');alternative.type='button';alternative.className='ui-confirm-alternative';alternative.textContent='Confirm without holding';hint.after(alternative);
  let elapsed=0,last=0,frame=0,down=false,committed=false,origin=null;
  const paint=()=>button.style.setProperty('--hold',Math.floor(Math.min(1,elapsed/duration)*20)/20);
  const reset=()=>{cancelAnimationFrame(frame);frame=0;down=false;elapsed=0;origin=null;paint();};
  const confirm=()=>{if(committed||button.disabled)return;committed=true;reset();button.dataset.confirmed='true';Promise.resolve(onConfirm?.()).finally(()=>{committed=false;delete button.dataset.confirmed;});};
  const loop=now=>{if(!button.isConnected||button.disabled||document.hidden){reset();return;}const dt=Math.max(0,now-last);last=now;elapsed=Math.max(0,elapsed+(down?dt:-dt*2.5));paint();if(elapsed>=duration){frame=0;confirm();return;}if(elapsed>0||down)frame=requestAnimationFrame(loop);else frame=0;};
  const begin=point=>{if(button.disabled||committed)return;down=true;origin=point;last=performance.now();if(!frame)frame=requestAnimationFrame(loop);};const release=event=>{if(down&&['pointerup','keyup'].includes(event?.type)){const now=performance.now();elapsed+=Math.max(0,now-last);last=now;if(elapsed>=duration&&!document.hidden){confirm();return;}}down=false;origin=null;};
  button.addEventListener('pointerdown',event=>{if(event.button!==0)return;button.setPointerCapture(event.pointerId);begin({x:event.clientX,y:event.clientY});});button.addEventListener('pointermove',event=>{if(origin&&Math.hypot(event.clientX-origin.x,event.clientY-origin.y)>10)release();});['pointerup','pointercancel','pointerleave','blur'].forEach(name=>button.addEventListener(name,release));button.addEventListener('keydown',event=>{if([' ','Enter'].includes(event.key)){event.preventDefault();if(!event.repeat)begin(null);}else if(event.key==='Escape'){event.preventDefault();reset();}});button.addEventListener('keyup',event=>{if([' ','Enter'].includes(event.key))release(event);});button.addEventListener('click',event=>event.preventDefault());window.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
  alternative.addEventListener('click',()=>{if(button.disabled||committed)return;const dialog=document.createElement('dialog');dialog.className='ui-confirm-dialog';const title=document.createElement('h2'),text=document.createElement('p'),cancel=document.createElement('button'),ok=document.createElement('button'),actions=document.createElement('div');title.textContent='Start this audit?';title.id='hold-title-'+(++serial);dialog.setAttribute('aria-labelledby',title.id);text.textContent=description();cancel.textContent='Keep reviewing';ok.textContent='Start reviewed audit';cancel.type=ok.type='button';actions.className='ui-confirm-actions';ok.className='button';cancel.className='quiet-button';actions.append(cancel,ok);dialog.append(title,text,actions);document.body.append(dialog);const cleanup=()=>{dialog.remove();alternative.focus();};dialog.addEventListener('close',cleanup,{once:true});cancel.addEventListener('click',()=>dialog.close());ok.addEventListener('click',()=>{dialog.close();confirm();});dialog.showModal();cancel.focus();});
  const sync=()=>{alternative.disabled=button.disabled;button.dataset.uiLabel=button.textContent;button.setAttribute('aria-label',button.textContent);};new MutationObserver(sync).observe(button,{attributes:true,attributeFilter:['disabled'],childList:true});sync();
 };
 function chart(root){
  if(root.dataset.uiReady)return;root.dataset.uiReady='true';const plot=root.querySelector('.ui-spark-plot,.ui-heat-grid'),points=Array.from(plot.querySelectorAll('[data-point]')).sort((a,b)=>Number(a.dataset.point)-Number(b.dataset.point)),heat=root.dataset.uiChart==='heat',label=root.querySelector('[data-ui-read-label]'),value=root.querySelector('[data-ui-read-value]'),plate=root.querySelector('.ui-spark-plate');let active=null;
  const show=index=>{active=index;const point=points[index];points.forEach((p,i)=>{p.classList.toggle('is-active',i===index);if(heat)p.setAttribute('aria-selected',String(i===index));});root.classList.toggle('is-inspecting',index!==null);if(point){label.textContent=point.dataset.label;value.textContent=point.dataset.value===''?'Not observed':format(point.dataset.value)+' '+root.dataset.unit;if(heat)plot.setAttribute('aria-activedescendant',point.id);else{plot.setAttribute('aria-valuenow',index);plot.setAttribute('aria-valuetext',point.dataset.label+': '+point.dataset.value+' '+root.dataset.unit);plate.style.width=point.offsetWidth+'px';plate.style.translate=point.offsetLeft+'px 0px';}}else{label.textContent=root.dataset.label;value.textContent=format(root.dataset.total)+' '+root.dataset.unit;plot.removeAttribute('aria-activedescendant');}};
  plot.addEventListener('pointermove',event=>{const point=event.target.closest('[data-point]');if(point)show(Number(point.dataset.point));});plot.addEventListener('pointerleave',()=>show(null));plot.addEventListener('blur',()=>show(null));plot.addEventListener('keydown',event=>{let next=active??points.length-1;if(event.key==='Escape'){show(null);return;}if(event.key==='Home')next=0;else if(event.key==='End')next=points.length-1;else if(event.key==='ArrowRight')next+=heat?7:1;else if(event.key==='ArrowLeft')next-=heat?7:1;else if(event.key==='ArrowUp')next+=heat?-1:1;else if(event.key==='ArrowDown')next+=heat?1:-1;else return;event.preventDefault();show(Math.max(0,Math.min(points.length-1,next)));});
 }
 UI.hydrate=(root=document)=>{
  root.querySelectorAll('select[data-ui-dropdown]').forEach(dropdown);root.querySelectorAll('.ui-dropdown').forEach(w=>w._uiSync?.());root.querySelectorAll('input[data-ui-switch]').forEach(springSwitch);root.querySelectorAll('[data-ui-chart]').forEach(chart);
  root.querySelectorAll('[data-ui-popover]:not([data-ui-ready])').forEach(button=>{button.dataset.uiReady='true';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');button.addEventListener('click',()=>UI.popover(button));});
  root.querySelectorAll('[data-ui-quota]:not([data-ui-ready])').forEach(quota=>{quota.dataset.uiReady='true';if(quota.dataset.uiQuota===''||reduced())return;const target=Number(quota.dataset.uiQuota)*100,arc=quota.querySelector('.ui-quota-arc'),text=quota.querySelector('.ui-quota-dial>strong');let value=0,velocity=0,last=0,start=0;arc.style.animation='none';const tick=now=>{if(!quota.isConnected)return;if(!start)start=now;const dt=Math.min(.032,last?(now-last)/1000:.016);last=now;velocity+=(target-value)*180*dt;velocity*=Math.exp(-24*dt);value+=velocity*dt;const shown=Math.max(0,Math.min(100,value));arc.style.strokeDashoffset=100-shown;text.textContent=Math.round(shown)+'%';if(now-start<2200&&(Math.abs(value-target)>.03||Math.abs(velocity)>.03))requestAnimationFrame(tick);else{arc.style.strokeDashoffset=100-target;text.textContent=Math.round(target)+'%';}};requestAnimationFrame(tick);});
 };
 if(typeof document!=='undefined'){
  const boot=()=>{UI.hydrate();let frame=0;new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;UI.hydrate();});}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','selected']});};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 }
})();
