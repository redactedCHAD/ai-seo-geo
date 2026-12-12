import {orbitGeometry, orbitPoint, inertiaStep} from './orbit-model.mjs';
function initialize() {
 const hero=document.querySelector('.orbit-hero'),stage=document.getElementById('orbitStage');
 if(!hero||!stage||stage.dataset.ready)return;
 const nodes=Array.from(stage.querySelectorAll('.orbit-source'));if(nodes.length!==12)return;
 stage.dataset.ready='true';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),compact=matchMedia('(max-width: 700px)');
 const pause=document.getElementById('orbitPause');
 let angle=.10,velocity=0,frame=0,last=0,paused=reduced.matches,visible=true,hovered=false,focused=false,layout='orbit',drag=null,suppressClick=false;
 let geometry;
 function measure(){geometry=orbitGeometry(stage.clientWidth,stage.clientHeight,compact.matches);paint();}
 function paint(){if(layout!=='orbit'||!geometry)return;nodes.forEach((node,i)=>{const p=orbitPoint(i,nodes.length,angle,geometry,compact.matches);node.style.transform=`translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) scale(${p.scale}) rotate(${p.tilt}deg)`;node.style.zIndex=String(p.z);});}
 const running=()=>!paused&&!hovered&&!focused&&!drag&&visible&&!document.hidden&&layout==='orbit';
 function tick(now){frame=0;const dt=last?(now-last)/1000:0;last=now;if(running()){({angle,velocity}=inertiaStep(angle,velocity,dt));paint();schedule();}}
 function schedule(){if(running()&&!frame){last=performance.now();frame=requestAnimationFrame(tick);}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
 function update(){pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Resume orbit motion':'Pause orbit motion');pause.querySelector('span').textContent=paused?'Resume':'Pause';hero.dataset.motion=paused?'paused':'running';if(running())schedule();else stop();}
 pause.addEventListener('click',()=>{paused=!paused;update();});
 document.querySelectorAll('[data-orbit-layout]').forEach(button=>button.addEventListener('click',()=>{
  layout=button.dataset.orbitLayout;hero.dataset.layout=layout;
  hero.querySelector('.orbit-hint').textContent=layout==='orbit'?'Drag to orbit · Select a source to follow its role':'Select a source to follow its playbook steps';
  document.querySelectorAll('[data-orbit-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  pause.disabled=layout==='grid';velocity=0;measure();update();
 }));
 stage.addEventListener('pointerover',event=>{if(event.target.closest('.orbit-source')){hovered=true;stop();}});
 stage.addEventListener('pointerout',event=>{if(!event.relatedTarget?.closest?.('.orbit-source')){hovered=false;schedule();}});
 stage.addEventListener('focusin',()=>{focused=nodes.some(node=>node.matches(':focus-visible'));if(focused)stop();});
 stage.addEventListener('focusout',()=>{queueMicrotask(()=>{focused=nodes.some(node=>node.matches(':focus-visible'));if(!focused)schedule();});});
 stage.addEventListener('pointerdown',event=>{
  if(event.button!==0||layout!=='orbit'||event.target.closest('input,select')||(event.target.closest('a')&&!event.target.closest('.orbit-source')))return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,time:performance.now(),active:false,touch:event.pointerType==='touch'};stop();
 });
 window.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y,travelX=event.clientX-drag.startX,travelY=event.clientY-drag.startY;
  if(!drag.active){if(Math.hypot(travelX,travelY)<6)return;if(drag.touch&&Math.abs(travelY)>Math.abs(travelX)){drag=null;schedule();return;}drag.active=true;stage.setPointerCapture(event.pointerId);hero.classList.add('is-dragging');}
  const time=performance.now(),delta=dx*.0055+dy*.0015;
  angle+=delta;velocity=Math.max(-3.8,Math.min(3.8,delta/Math.max(.016,(time-drag.time)/1000)));
  drag.x=event.clientX;drag.y=event.clientY;drag.time=time;paint();
 },{passive:true});
 function release(event){if(!drag||event.pointerId!==drag.id)return;suppressClick=drag.active;drag=null;hero.classList.remove('is-dragging');if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);hovered=false;schedule();}
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',event=>{release(event);suppressClick=false;});
 stage.addEventListener('click',event=>{if(suppressClick){event.preventDefault();event.stopImmediatePropagation();suppressClick=false;}},true);
 stage.addEventListener('wheel',event=>{if(layout==='orbit'&&!paused&&!reduced.matches){velocity=Math.max(-2,Math.min(2,velocity+(event.deltaX+event.deltaY)*.003));schedule();}},{passive:true});
 // The document always keeps normal vertical scrolling. Pausing never blocks source selection.
 document.addEventListener('visibilitychange',()=>{document.hidden?stop():schedule();});
 reduced.addEventListener('change',()=>{paused=reduced.matches;velocity=0;update();});
 const resize=new ResizeObserver(measure);resize.observe(stage);compact.addEventListener('change',measure);
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?schedule():stop();},{threshold:.05});observer.observe(hero);
 measure();update();
}
if(document.getElementById('sourceOrbit')?.children.length)initialize();
else window.addEventListener('seo-providers-ready',initialize,{once:true});
