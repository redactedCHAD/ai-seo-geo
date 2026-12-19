import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const ffmpeg=process.env.FFMPEG||'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe';
// Sentence boundaries verified against the generated waveform; each phrase lands on its scene.
const clips=[{a:0,b:2.72,speed:1,at:.15},{a:3,b:7.8,speed:.85,at:3.35},{a:8,b:10,speed:.8,at:11.6},{a:10.25,b:11.94,speed:.85,at:16.05},{a:12,b:13.72,speed:.85,at:18.1},{a:14.1,b:16.15,speed:.94,at:20.5},{a:16.5,b:17.29,speed:.95,at:22.9}];
const filters=['[0:a]volume=0.28[music]','[1:a]loudnorm=I=-16:TP=-2:LRA=9,asplit=7'+clips.map((_,i)=>`[v${i}]`).join('')];
clips.forEach((c,i)=>filters.push(`[v${i}]atrim=start=${c.a}:end=${c.b},asetpts=PTS-STARTPTS,atempo=${c.speed},adelay=${Math.round(c.at*1000)}:all=1[n${i}]`));
filters.push('[music]'+clips.map((_,i)=>`[n${i}]`).join('')+'amix=inputs=8:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[audio]');
fs.mkdirSync('../site/media',{recursive:true});
execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-i','review/seogeogo-launch-v2.mp4','-i','public/vsl-narration.wav','-filter_complex',filters.join(';'),'-map','0:v:0','-map','[audio]','-c:v','copy','-c:a','aac','-b:a','192k','-t','24','-movflags','+faststart','../site/media/launch-vsl.mp4'],{stdio:'inherit',windowsHide:true});
console.log('Narrated VSL mixed; original approved visuals preserved.');
