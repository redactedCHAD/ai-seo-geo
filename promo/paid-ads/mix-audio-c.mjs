// Mix approved Fish takes locally; no generation or network calls.
import {execFileSync} from 'node:child_process';import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const asset=n=>fileURLToPath(new URL('assets/c/'+n,import.meta.url));
const takes=[['hook',120],['performance',4400],['ai',11600],['keywords',20300],['links',28300],['actions',35300],['savings',42250],['cta',50150]];
const inputs=takes.flatMap(([n])=>['-i',asset(n+'.mp3')]);
const durations=takes.map(([n,start])=>({name:n,startMs:start,duration:Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',asset(n+'.mp3')],{encoding:'utf8',windowsHide:true}).trim())}));
for(let i=0;i<durations.length;i++){const end=durations[i].startMs/1000+durations[i].duration;if(end>(durations[i+1]?.startMs/1000||54))throw Error('Speech overlaps next take: '+durations[i].name);}
const filters=takes.map(([,start],i)=>`[${i}:a]adelay=${start}:all=1[a${i}]`);filters.push(takes.map((_,i)=>`[a${i}]`).join('')+'amix=inputs=8:duration=longest:normalize=0,apad=whole_dur=54,loudnorm=I=-16:TP=-1.5:LRA=9[a]');
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...inputs,'-filter_complex',filters.join(';'),'-map','[a]','-ar','48000','-ac','1','-t','54',asset('fish-mix.wav')],{stdio:'inherit',windowsHide:true});
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',asset('fish-mix.wav'),'-b:a','128k',asset('fish-mix.mp3')],{stdio:'inherit',windowsHide:true});
fs.writeFileSync(asset('audio-timing.json'),JSON.stringify(durations,null,2));console.log(durations);
