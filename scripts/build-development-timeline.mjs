// Internal documentation only. Deliberately separate from the public build.
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url),read=p=>fs.readFile(new URL(p,root),'utf8');
const data=JSON.parse(await read('docs/internal/development-timeline.data.json'));
const log=execFileSync('git',['log','--reverse','--format=%h%x09%aI%x09%s',data.revision],{cwd:root,encoding:'utf8'}).trim();
data.commits=log.split('\n').map(line=>{const[hash,date,...title]=line.split('\t');return{hash,date,title:title.join('\t')};});
const valid=new Set(data.commits.map(c=>c.hash));
for(const m of data.milestones){for(const hash of m.commits)if(!valid.has(hash))throw Error('Missing timeline commit '+hash);for(const[,ref]of m.refs)await fs.access(new URL(ref,root));}
data.activeDates=[...new Set(data.commits.map(c=>c.date.slice(0,10)))];
const template=await read('docs/internal/development-timeline.template.html');
const encoded=JSON.stringify(data).replaceAll('<','\\u003c');
await fs.writeFile(new URL('docs/internal/development-timeline.html',root),template.replace('<!-- TIMELINE_DATA -->',encoded));
console.log(`Internal timeline: ${data.milestones.length} work blocks, ${data.commits.length} commits, ${data.activeDates.length} active dates; through ${data.revision}. Not published.`);
