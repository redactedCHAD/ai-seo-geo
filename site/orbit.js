import {orbitGeometry, orbitPoint, inertiaStep} from './orbit-model.mjs';
function initialize() {
 const hero=document.querySelector('.orbit-hero'),stage=document.getElementById('orbitStage');
 if(!hero||!stage||stage.dataset.ready)return;
 const nodes=Array.from(stage.querySelectorAll('.orbit-source'));if(!nodes.length)return;
 stage.dataset.ready='true';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),compact=matchMedia('(max-width: 700px)');
 let angle=.10,velocity=0,frame=0,last=0,paused=reduced.matches,visible=true,hovered=false,focused=false,layout='orbit',drag=null,suppressClick=false;
 let geometry;
 function measure(){geometry=orbitGeometry(stage.clientWidth,stage.clientHeight,compact.matches);paint();}
 function paint(){if(layout!=='orbit'||!geometry)return;nodes.forEach((node,i)=>{const p=orbitPoint(i,nodes.length,angle,geometry,compact.matches);node.style.transform=`translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) scale(${p.scale}) rotate(${p.tilt}deg)`;node.style.zIndex=String(p.z);});}
 const running=()=>!transitioning&&!paused&&!hovered&&!focused&&!drag&&visible&&!document.hidden&&layout==='orbit';
 function tick(now){frame=0;const dt=last?(now-last)/1000:0;last=now;if(running()){({angle,velocity}=inertiaStep(angle,velocity,dt));paint();schedule();}}
 function schedule(){if(running()&&!frame){last=performance.now();frame=requestAnimationFrame(tick);}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
 function update(){hero.dataset.motion=paused?'paused':'running';if(running())schedule();else stop();}
 const layoutToggle=document.getElementById('orbitLogoToggle');
 let transitioning=false;
 layoutToggle?.addEventListener('click',async()=>{
  if(transitioning)return;
  transitioning=true;stop();velocity=0;
  const capture=node=>({rect:node.getBoundingClientRect(),width:node.offsetWidth,height:node.offsetHeight,matrix:new DOMMatrix(getComputedStyle(node).transform)});
  const before=nodes.map(capture),copy=hero.querySelector('.hero-copy'),oldCopy=copy.getBoundingClientRect(),oldHeight=hero.getBoundingClientRect().height;
  layout=layout==='orbit'?'grid':'orbit';hero.dataset.layout=layout;
  layoutToggle.setAttribute('aria-pressed',String(layout==='grid'));
  layoutToggle.setAttribute('aria-label',layout==='grid'?'Arrange sources in an orbit':'Arrange sources in rows');
  layoutToggle.title=layout==='grid'?'Return to orbit':'Arrange sources in rows';
  if(layout==='grid')nodes.forEach(node=>node.style.removeProperty('transform'));
  measure();
  if(!reduced.matches){
   const after=nodes.map(capture),newCopy=copy.getBoundingClientRect(),newHeight=hero.getBoundingClientRect().height;
   const timing={duration:1100,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'};
   hero.classList.add('is-transitioning');
   const animations=nodes.map((node,i)=>{
    const a=before[i],b=after[i];
    const x=a.rect.x+a.rect.width/2-b.rect.x-b.rect.width/2+b.matrix.e,y=a.rect.y+a.rect.height/2-b.rect.y-b.rect.height/2+b.matrix.f;
    const sx=a.width/b.width,sy=a.height/b.height,m=a.matrix;
    const from=`matrix(${m.a*sx},${m.b*sx},${m.c*sy},${m.d*sy},${x},${y})`;
    return node.animate([{transform:from},{transform:b.matrix.toString()}],timing);
   });
   animations.push(copy.animate([{translate:`${oldCopy.x-newCopy.x}px ${oldCopy.y-newCopy.y}px`},{translate:'0px 0px'}],timing));
   // Move the content below as one surface, without resizing the orbit geometry every frame.
   const following=[...hero.parentElement.children].filter(node=>node!==hero&&Boolean(hero.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING));
   const footer=document.querySelector('body>.footer');if(footer)following.push(footer);
   following.forEach(node=>animations.push(node.animate([{translate:`0px ${oldHeight-newHeight}px`},{translate:'0px 0px'}],timing)));
   await Promise.allSettled(animations.map(animation=>animation.finished));
   animations.forEach(animation=>animation.cancel());hero.classList.remove('is-transitioning');
  }
  transitioning=false;update();
 });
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
 const resize=new ResizeObserver(()=>{if(!transitioning)measure();});resize.observe(stage);compact.addEventListener('change',measure);
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?schedule():stop();},{threshold:.05});observer.observe(hero);
 measure();update();
}
if(document.getElementById('sourceOrbit')?.children.length)initialize();
else window.addEventListener('seo-providers-ready',initialize,{once:true});
