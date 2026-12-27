import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Audio,Composition,Img,OffthreadVideo,Sequence,continueRender,delayRender,interpolate,registerRoot,staticFile,useCurrentFrame} from 'remotion';
const P='#f4f0e5',I='#191a17',Y='#f5db39',M='#67665b';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const ease=(f:number,a:number,b:number)=>{const x=interpolate(f,[a,b],[0,1],clamp);return x*x*(3-2*x);};
const shots=[
 {a:117,b:342,img:'performance',title:'Know what slows you down.',provider:'DataForSEO',origin:'Google Lighthouse · lab tests',icon:'dataforseo',fields:'Performance score · LCP · CLS',pan:400},
 {a:330,b:411,img:'ai-question',title:'See who AI recommends.',provider:'Cloro',origin:'ChatGPT · Gemini · Google AI Mode',icon:'cloro',fields:'Tested question · brand mentions',pan:0},
 {a:399,b:501,img:'ai-answer',title:'Read the actual answer.',provider:'Cloro',origin:'ChatGPT · saved answer excerpt',icon:'cloro',fields:'Answer text · cited source domains',pan:80},
 {a:489,b:612,img:'perplexity',title:'See which sites get cited.',provider:'DataForSEO',origin:'Perplexity · web-enabled API response',icon:'dataforseo',fields:'Returned citation links · API response sample',pan:0},
 {a:600,b:735,img:'keyword-table',title:'Find demand worth pursuing.',provider:'Serpstat',origin:'US keyword estimates',icon:'serpstat',fields:'Selected keyword · volume · difficulty',pan:100},
 {a:723,b:852,img:'serp',title:'Know who you compete with.',provider:'Crawl4AI via Treg',origin:'Google organic results · saved sample',icon:'crawl4ai',fields:'Result order · title · competing URL',pan:120},
 {a:840,b:954,img:'moz',title:'Put authority in context.',provider:'Moz',origin:'Moz link index · proprietary scores',icon:'moz',fields:'Domain Authority · Page Authority · peers',pan:80},
 {a:942,b:1062,img:'anchors',title:'Understand your link profile.',provider:'SE Ranking',origin:'Backlink index · returned anchor sample',icon:'se-ranking',fields:'Anchor text · backlinks · referring domains',pan:100},
 {a:1050,b:1164,img:'action',title:'Turn research into priorities.',provider:'Retained source evidence',origin:'Findings and recommendations · review first',icon:null,fields:'Your next move, backed by evidence',pan:0},
 {a:1152,b:1272,img:'downloads',title:'Hand off the next step.',provider:'PDF + developer brief',origin:'Real report export controls',icon:null,fields:'GSC / GA4 optional · public data first',pan:0}
];
const caps=[
 [.12,3.3,'Paying for several SEO tools just to get one useful report?'],
 [4.4,7.5,'SEO GEO GO brings the research together.'],[7.5,10.6,'Lighthouse performance, through DataForSEO.'],
 [11.6,15.2,'AI answers and citations, through Cloro and DataForSEO.'],[15.2,18.2,'See who gets mentioned, and which sites get cited.'],
 [20.3,22.3,'Keyword demand from Serpstat.'],[22.3,24.8,'Google search results, with competing sites in view.'],
 [28.3,30.3,'Authority metrics from Moz.'],[30.3,32.8,'Referring domains and anchor text from SE Ranking.'],
 [35.3,38.4,'A prioritized action list, with evidence and a developer handoff.'],[38.4,41.4,'Google accounts are optional.'],
 [42.25,44.5,'Only using separate subscriptions for these reports?'],[44.5,47.2,'You may be able to cut hundreds from your monthly stack.'],
 [50.15,51.65,'Keep the featured research.'],[51.65,53.1,'Explore the sample report.']
];
function Font(){const[h]=useState(()=>delayRender('Local DM Sans'));useEffect(()=>{new FontFace('DM',`url(${staticFile('dm-sans.woff2')})`).load().then(face=>{document.fonts.add(face);continueRender(h);}).catch(()=>continueRender(h));},[h]);return null;}
function Brand({dark=false}:{dark?:boolean}){return <div style={{display:'flex',alignItems:'center',gap:13}}><Img src={staticFile('mark.svg')} style={{width:44,height:44}}/><Img src={staticFile('wordmark.svg')} style={{width:260,filter:dark?'invert(1)':'none'}}/></div>;}
function Frame({shot,f}:{shot:typeof shots[number],f:number}){const enter=ease(f,shot.a,shot.a+12),p=ease(f,shot.a+25,shot.b-18);return <AbsoluteFill style={{background:P,opacity:enter,transform:`translateY(${(1-enter)*14}px)`}}>
 <div style={{position:'absolute',top:135,left:42,right:42,fontSize:65,lineHeight:1.06,fontWeight:600,letterSpacing:-2.6}}>{shot.title}</div>
 <div style={{position:'absolute',top:290,left:42,right:42,borderTop:'2px solid #191a17',borderBottom:'1px solid #c8c1ad',height:154,display:'flex',alignItems:'center',gap:20}}>
  {shot.icon&&<Img src={staticFile('c/'+shot.icon+'.png')} style={{width:91,height:91,objectFit:'contain'}}/>}
  <div><div style={{fontSize:40,fontWeight:650,letterSpacing:-.8}}>{shot.provider}</div><div style={{fontSize:30,lineHeight:1.3,color:M,marginTop:7}}>{shot.origin}</div></div>
 </div>
 <div style={{position:'absolute',left:30,right:30,top:482,height:1068,background:'#fffdf6',border:'1px solid #cec7b5',borderRadius:14,overflow:'hidden',boxShadow:'0 20px 55px #342e1414'}}>
  <div style={{height:43,display:'flex',alignItems:'center',padding:'0 22px',fontSize:20,color:M,background:'#eae4d6',borderBottom:'1px solid #d4cdbc'}}>distropixel.com / saved report</div>
  <div style={{position:'absolute',top:44,bottom:0,left:0,right:0,overflow:'hidden'}}><Img src={staticFile('c/'+shot.img+'.png')} style={{width:'100%',display:'block',transform:`translateY(${-shot.pan*p}px) scale(${1+.008*p})`,transformOrigin:'top center'}}/>
   {shot.img==='downloads'&&<div style={{position:'absolute',left:50,right:50,top:760,fontSize:44,lineHeight:1.2,letterSpacing:-1}}>One clear plan.<br/><span style={{color:M}}>Ready for your next move.</span></div>}
  </div>
 </div>
 <div style={{position:'absolute',left:42,right:42,top:1590,fontSize:30,lineHeight:1.3,color:M}}>{shot.fields}</div>
 </AbsoluteFill>;}
function Price({f}:{f:number}){const p=ease(f,1260,1275);return <AbsoluteFill style={{background:I,color:P,padding:48,opacity:p,transform:`translateY(${(1-p)*18}px)`}}>
 <div style={{position:'absolute',top:155,left:48,right:48,fontSize:79,fontWeight:600,letterSpacing:-3,lineHeight:1.02}}>Keep the research.<br/><span style={{color:Y}}>Cut the stack.</span></div>
 <div style={{position:'absolute',top:410,left:48,right:48,borderTop:'1px solid #68675c',paddingTop:27,fontSize:27,color:'#bcb8a9'}}>ILLUSTRATIVE MONTHLY SUBSCRIPTIONS</div>
 <div style={{position:'absolute',top:490,left:48,right:48,fontSize:41,lineHeight:1.9}}><div>Semrush Starter <span style={{float:'right'}}>$199</span></div><div>Ahrefs Lite <span style={{float:'right'}}>$129</span></div><div style={{borderTop:'1px solid #68675c',marginTop:17,paddingTop:10}}>Combined <strong style={{float:'right',fontSize:66,color:Y}}>$328<span style={{fontSize:29}}>/mo</span></strong></div></div>
 <div style={{position:'absolute',top:860,left:48,right:48,background:Y,color:I,padding:32,borderRadius:12}}><div style={{fontSize:27}}>SEO GEO GO · PLANNED SOLO OFFER</div><div style={{fontSize:96,fontWeight:600,letterSpacing:-4,marginTop:10}}>$99<span style={{fontSize:39,letterSpacing:0}}>/month</span></div><div style={{fontSize:37,marginTop:7}}>4 reports or refreshes</div><div style={{fontSize:26,marginTop:15}}>Beta pricing · live billing remains off</div></div>
 <div style={{position:'absolute',top:1240,left:48,right:48,fontSize:32,lineHeight:1.5,color:'#d5d0c1'}}>Different features and limits.<br/>Savings depend on your existing stack<br/>and whether these reports meet your needs.</div>
 <div style={{position:'absolute',top:1450,left:48,right:48,fontSize:25,lineHeight:1.6,color:'#bcb8a9'}}>Selected monthly list prices, before tax.<br/>semrush.com/pricing · ahrefs.com/pricing<br/>Checked Dec 26, 2026 · lower-cost plans exist</div>
 </AbsoluteFill>;}
function VideoC(){const f=useCurrentFrame(),cap=caps.find(c=>f/30>=Number(c[0])&&f/30<Number(c[1])),end=ease(f,1500,1516);return <AbsoluteFill style={{background:P,color:I,fontFamily:'DM,Arial,sans-serif',overflow:'hidden'}}><Font/><Audio src={staticFile('c/fish-mix.wav')}/>
 {f<132&&<AbsoluteFill><div style={{position:'absolute',top:145,left:42,right:42,fontSize:82,letterSpacing:-3.5,lineHeight:1.02,fontWeight:600}}>One report.<br/>How many subscriptions?</div><div style={{position:'absolute',top:415,left:32,right:32,bottom:290,borderRadius:15,overflow:'hidden',background:I}}><Img src={staticFile('c/presenter-last.png')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 35%'}}/><Sequence from={4} durationInFrames={94}><OffthreadVideo src={staticFile('c/presenter.mp4')} muted style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 35%'}}/></Sequence></div><div style={{position:'absolute',left:42,top:1660,fontSize:27,color:M}}>AI presenter · Fish Audio voice</div></AbsoluteFill>}
 {shots.filter(s=>f>=s.a&&f<s.b).map(shot=><Frame key={shot.img} shot={shot} f={f}/>)}
 {f>=1260&&<Price f={f}/>}
 {f>=1500&&<AbsoluteFill style={{background:Y,opacity:end,transform:`translateY(${(1-end)*18}px)`}}><div style={{position:'absolute',left:48,right:48,top:310,fontSize:109,lineHeight:1.02,fontWeight:600,letterSpacing:-5}}>The research.<br/>The evidence.<br/>Your next move.</div><div style={{position:'absolute',left:48,right:48,top:900,fontSize:41,lineHeight:1.4}}>Explore the saved DistroPixel report.<br/>See the findings and their sources.</div><div style={{position:'absolute',left:48,right:48,top:1180,padding:'29px 32px',borderRadius:9,background:I,color:P,fontSize:41}}>Explore the sample report <span style={{float:'right'}}>↗</span></div><div style={{position:'absolute',left:48,top:1430,fontSize:43}}>seogeogo.com</div></AbsoluteFill>}
 <div style={{position:'absolute',top:35,left:42,right:42,display:'flex',justifyContent:'space-between',alignItems:'center'}}><Brand dark={f>=1260&&f<1500}/><span style={{fontSize:23,color:f>=1260&&f<1500?'#bcb8a9':M}}>REAL REPORT. CLEAR SOURCES.</span></div>
 <div style={{position:'absolute',top:111,left:42,right:42,height:3,background:f>=1260&&f<1500?'#45453e':'#d8d1bf'}}><div style={{height:3,width:((f/1620)*100)+'%',background:f>=1260&&f<1500?Y:I}}/></div>
 {cap&&<div style={{position:'absolute',left:42,right:42,top:1690,textAlign:'center'}}><span style={{display:'inline-block',background:f>=1260&&f<1500?P:I,color:f>=1260&&f<1500?I:P,padding:'13px 21px',borderRadius:7,fontSize:34,lineHeight:1.35,fontWeight:500}}>{cap[2]}</span></div>}
 <div style={{position:'absolute',left:42,right:42,bottom:38,fontSize:21,color:f>=1260&&f<1500?'#bcb8a9':M,display:'flex',justifyContent:'space-between'}}><span>{f<117?'AI demonstration · review draft':'Saved DistroPixel example · Dec 12, 2026'}</span><span>seogeogo.com ↗</span></div>
 </AbsoluteFill>;}
registerRoot(()=> <Composition id="VideoC" component={VideoC} width={1080} height={1920} fps={30} durationInFrames={1620}/>);
