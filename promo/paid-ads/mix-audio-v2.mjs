// Reuses approved Fish clips. No external calls or automatic regeneration.
import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const asset=n=>fileURLToPath(new URL('assets/v2/'+n,import.meta.url));
const names=['hook-sync.mp3','scope.mp3','actions.mp3','evidence.mp3','handoff.mp3','cta.mp3'];
const starts=[100,3700,11600,15300,19800,24750];
const inputs=names.flatMap(n=>['-i',asset(n)]);
const filters=names.map((_,i)=>`[${i}:a]adelay=${starts[i]}:all=1[a${i}]`);
filters.push(names.map((_,i)=>`[a${i}]`).join('')+'amix=inputs=6:duration=longest:normalize=0,apad=whole_dur=28,loudnorm=I=-16:TP=-1.5:LRA=9[a]');
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...inputs,'-filter_complex',filters.join(';'),'-map','[a]','-ar','48000','-ac','1','-t','28',asset('fish-mix.wav')],{stdio:'inherit',windowsHide:true});
