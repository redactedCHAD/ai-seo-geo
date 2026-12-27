import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Audio,Composition,Img,OffthreadVideo,Sequence,continueRender,delayRender,interpolate,registerRoot,staticFile,useCurrentFrame} from 'remotion';
const P='#f4f0e5',I='#191a17',Y='#f5db39',M='#626254';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const unit=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],clamp);
const smooth=(v:number)=>v*v*(3-2*v);
const ramp=(f:number,a:number,b:number)=>smooth(unit(f,a,b));
const scenes=[
 {start:100,end:252,asset:'performance',title:'Start with real lab data.',step:'01 / Performance',pan:105},
 {start:234,end:348,asset:'ai',title:'Read the actual AI answers.',step:'02 / AI visibility',pan:90},
 {start:330,end:462,asset:'action',title:'Start with the top actions.',step:'03 / Your next move',pan:0},
 {start:444,end:510,asset:'action-expanded',title:'Open the recorded detail.',step:'03 / Your next move',pan:110},
 {start:492,end:600,asset:'source',title:'Inspect the evidence behind it.',step:'04 / Source evidence',pan:180},
 {start:582,end:738,asset:'downloads',title:'A report. A developer handoff.',step:'05 / Take the next step',pan:0}
];
const captions=[
 {start:0.1,end:2.5,text:'Which fix should your business make first?'},
 {start:3.7,end:6.15,text:'SEO GEO GO brings website performance,'},
 {start:6.15,end:9.3,text:'AI visibility, competitors and backlink research'},
 {start:9.3,end:11.3,text:'into one report.'},
 {start:11.6,end:13.3,text:'Start with the top actions.'},
 {start:15.3,end:17.35,text:'Open the evidence behind a finding.'},
 {start:19.8,end:22.9,text:'Then download a PDF or a brief for your developer.'},
 {start:24.75,end:26.6,text:'Explore the sample report.'}
];
function Font(){const[h]=useState(()=>delayRender('Local DM Sans'));useEffect(()=>{new FontFace('DM',`url(${staticFile('dm-sans.woff2')})`).load().then(face=>{document.fonts.add(face);continueRender(h);}).catch(()=>continueRender(h));},[h]);return null;}
function Brand(){return <div style={{display:'flex',gap:12,alignItems:'center'}}><Img src={staticFile('mark.svg')} style={{width:43,height:43}}/><Img src={staticFile('wordmark.svg')} style={{width:254}}/></div>;}
function Screen({scene,f}:{scene:typeof scenes[number];f:number}){const progress=ramp(f,scene.start+22,scene.end-20);return <div style={{position:'absolute',inset:0,background:P,opacity:ramp(f,scene.start,scene.start+18),overflow:'hidden'}}><Img src={staticFile('v2/'+scene.asset+'.png')} style={{display:'block',width:'100%',transform:`translateY(${-scene.pan*progress}px) scale(${1+0.012*progress})`,transformOrigin:'center top'}}/>{scene.asset==='downloads'&&<div style={{position:'absolute',left:48,right:48,top:830,borderTop:'1px solid #d4cebd',paddingTop:35,fontSize:45,fontWeight:500,lineHeight:1.3}}>Keep the report.<br/><span style={{color:M}}>Hand off the next step.</span></div>}</div>;}
function RefinedAd(){const f=useCurrentFrame(),introOut=ramp(f,100,120),end=ramp(f,720,740),s=scenes.filter(s=>f>=s.start&&f<s.end).at(-1),caption=captions.find(c=>f/30>=c.start&&f/30<c.end);return <AbsoluteFill style={{background:P,color:I,fontFamily:'DM,Arial,sans-serif',overflow:'hidden'}}><Font/><Audio src={staticFile('v2/fish-mix.wav')}/>
 <div style={{position:'absolute',left:36,top:35,right:36,display:'flex',alignItems:'center',justifyContent:'space-between'}}><Brand/><span style={{fontSize:20,color:M}}>{f<100?'AI presenter · demonstration':'Saved DistroPixel report'}</span></div>
 <div style={{position:'absolute',top:111,left:36,right:36,height:2,background:'#ddd7c8'}}><div style={{height:'100%',background:I,width:((f/840)*100)+'%'}}/></div>
 <div style={{position:'absolute',left:36,right:36,top:137,height:68,fontSize:50,fontWeight:550,letterSpacing:-1.8,lineHeight:1.1}}>{f<120&&<span style={{position:'absolute',opacity:1-introOut}}>Which fix comes first?</span>}{scenes.filter(c=>f>=c.start&&f<c.end).map(c=>{const incoming=ramp(f,c.start,c.start+18),outgoing=1-ramp(f,c.end-18,c.end);return <span key={c.asset} style={{position:'absolute',opacity:incoming*outgoing,transform:`translateY(${(1-incoming)*9-(1-outgoing)*7}px)`}}>{c.title}</span>;})}</div>
 <div style={{position:'absolute',left:32,top:220,width:1016,height:1480,borderRadius:13,border:'1px solid #d0caba',overflow:'hidden',background:'#fffdf6',boxShadow:'0 20px 50px #32280c14'}}>
  <div style={{height:45,borderBottom:'1px solid #d8d2c3',background:'#ece7d9',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 23px',fontSize:19,color:M}}><span>SEO GEO GO / saved report</span><span>{s?.step||'A clear next move'}</span></div>
  <div style={{position:'absolute',left:0,right:0,top:46,bottom:0,overflow:'hidden'}}>
   {f<120&&<div style={{position:'absolute',inset:0,background:I}}><Img src={staticFile('v2/presenter-last.png')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 35%'}}/><Sequence from={3} durationInFrames={68}><OffthreadVideo src={staticFile('v2/presenter.mp4')} muted style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 35%'}}/></Sequence></div>}
   {scenes.filter(s=>f>=s.start&&f<s.end).map(scene=><Screen key={scene.asset} scene={scene} f={f}/>)}
  </div>
 </div>
 {caption&&<div style={{position:'absolute',left:45,right:45,top:1742,textAlign:'center'}}><span style={{display:'inline-block',background:I,color:P,padding:'13px 20px',fontSize:36,lineHeight:1.3,borderRadius:6,fontWeight:500}}>{caption.text}</span></div>}
 <div style={{position:'absolute',left:36,right:36,bottom:38,display:'flex',justifyContent:'space-between',fontSize:20,color:M}}><span>{f<100?'AI presenter · Fish Audio voice':'Saved DistroPixel example · Dec 12, 2026'}</span><span>seogeogo.com ↗</span></div>
 {f>=720&&<AbsoluteFill style={{background:Y,opacity:end,padding:55,transform:`translateY(${(1-end)*16}px)`}}><div style={{marginTop:15}}><Brand/></div><div style={{position:'absolute',left:55,right:55,top:400,fontSize:110,lineHeight:1.04,letterSpacing:-5,fontWeight:600}}>Evidence.<br/>Priorities.<br/>Your next move.</div><div style={{position:'absolute',left:55,right:55,top:1080,fontSize:39,lineHeight:1.4}}>Explore a real report.<br/>See the findings and their sources.</div><div style={{position:'absolute',left:55,right:55,top:1300,padding:'28px 31px',borderRadius:8,background:I,color:P,fontSize:38}}>Explore the sample report <span style={{float:'right'}}>↗</span></div><div style={{position:'absolute',left:55,bottom:125,fontSize:36}}>seogeogo.com</div>{caption&&<div style={{position:'absolute',left:55,right:55,bottom:280,fontSize:33,textAlign:'center'}}>{caption.text}</div>}</AbsoluteFill>}
 </AbsoluteFill>;}
registerRoot(()=> <Composition id="VideoARefined" component={RefinedAd} width={1080} height={1920} fps={30} durationInFrames={840}/>);
