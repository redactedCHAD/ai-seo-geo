import fs from 'node:fs/promises';
import path from 'node:path';
const seen=new Set();
async function install(name){
 if(seen.has(name))return;seen.add(name);
 const r=await fetch(`https://remocn.dev/r/${name}.json`);if(!r.ok)throw Error(name+': '+r.status);const item=await r.json();
 for(const file of item.files||[]){const target='src/'+(file.target||file.path.replace(/^registry\/remocn\//,'components/remocn/'));await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,file.content);}
 for(const dep of item.registryDependencies||[])if(dep.startsWith('@remocn/'))await install(dep.split('/').pop());
 console.log('Installed '+name);
}
await install('kinetic-center-build');await install('focus-pull');
