import {execFileSync} from 'node:child_process';
import {access} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);let failures=0;
function check(name,fn){try{const detail=fn();console.log('PASS / '+name+(detail?' / '+detail:''));}catch{failures++;console.log('MISSING / '+name);}}
check('Node 22+',()=>{if(Number(process.versions.node.split('.')[0])<22)throw Error();return process.versions.node;});
for(const name of ['marked','sanitize-html','@supabase/supabase-js'])check(name,()=>{require.resolve(name);});
for(const file of ['dashboard/data.js','reports/distropixel/baseline.md','reports/seolittleton/baseline.md','site/dm-sans.woff2'])try{await access(file);console.log('PASS / '+file);}catch{failures++;console.log('MISSING / '+file);}
check('Treg CLI',()=>execFileSync(process.env.TREG_CLI||'treg',['--version'],{encoding:'utf8',windowsHide:true,timeout:10000}).trim());
check('Treg authenticated balance access',()=>{execFileSync(process.env.TREG_CLI||'treg',['balance'],{encoding:'utf8',windowsHide:true,timeout:15000,stdio:['ignore','pipe','pipe']});return 'verified without printing account details';});
console.log('No research endpoints called. Public builds use saved data.');process.exitCode=failures?1:0;
