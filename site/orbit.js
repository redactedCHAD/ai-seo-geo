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
 const running=()=>!paused&&!hovered&&!focused&&!drag&&visible&&!document.hidden&&layout==='orbit';
 function tick(now){frame=0;const dt=last?(now-last)/1000:0;last=now;if(running()){({angle,velocity}=inertiaStep(angle,velocity,dt));paint();schedule();}}
 function schedule(){if(running()&&!frame){last=performance.now();frame=requestAnimationFrame(tick);}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
 function update(){hero.dataset.motion=paused?'paused':'running';if(running())schedule();else stop();}
 const layoutToggle=document.getElementById('orbitLogoToggle');
 let transitioning=false;
 layoutToggle?.addEventListener('click',async()=>{
  if(transitioning)return;
  transitioning=true;stop();velocity=0;
  const before=nodes.map(node=>node.getBoundingClientRect()),oldHeight=hero.getBoundingClientRect().height;
  layout=layout==='orbit'?'grid':'orbit';hero.dataset.layout=layout;
  layoutToggle.setAttribute('aria-pressed',String(layout==='grid'));
  layoutToggle.setAttribute('aria-label',layout==='grid'?'Arrange sources in an orbit':'Arrange sources in rows');
  layoutToggle.title=layout==='grid'?'Return to orbit':'Arrange sources in rows';
  measure();
  if(!reduced.matches){
   const after=nodes.map(node=>node.getBoundingClientRect()),newHeight=hero.getBoundingClientRect().height;
   const animations=nodes.map((node,i)=>{
    const a=before[i],b=after[i];
    return node.animate([{translate:`${a.x+a.width/2-b.x-b.width/2}px ${a.y+a.height/2-b.y-b.height/2}px`,scale:String(a.width/b.width)},{translate:'0px 0px',scale:'1'}],{duration:760,delay:i*17,easing:'cubic-bezier(.22,1,.36,1)'});
   });
   animations.push(hero.animate([{height:oldHeight+'px'},{height:newHeight+'px'}],{duration:800,easing:'cubic-bezier(.22,1,.36,1)'}));
   await Promise.allSettled(animations.map(animation=>animation.finished));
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
 const resize=new ResizeObserver(measure);resize.observe(stage);compact.addEventListener('change',measure);
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?schedule():stop();},{threshold:.05});observer.observe(hero);
 measure();update();
}
if(document.getElementById('sourceOrbit')?.children.length)initialize();
else window.addEventListener('seo-providers-ready',initialize,{once:true});
