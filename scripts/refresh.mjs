import {spawnSync} from 'node:child_process';
const args=process.argv.slice(2),site=args[args.indexOf('--site')+1];
if(!args.includes('--site')||!['distropixel','seolittleton'].includes(site))throw Error('Choose --site distropixel or --site seolittleton. Custom sites require their own reviewed property and research configuration.');
if(!args.includes('--confirm-metered'))throw Error('A refresh calls metered providers. Review current Treg catalog prices and the active Google connection, then add --confirm-metered. The saved $0.7984 run is not a new-run quote or cap.');
if(process.env.INTEL_ALLOW_METERED_REFRESH!=='true')throw Error('Set INTEL_ALLOW_METERED_REFRESH=true on the operator machine after reviewing the plan and current prices.');
console.log('Refreshing '+site+' using the operator Treg session and connected property. There is no verified whole-run hard spend cap; do not expose this command to public callers.');
for(const name of ['collect-free.mjs','collect-metered.mjs','collect-enriched.mjs','collect-v2.mjs','build-reports-and-data.mjs','build-product.mjs']){
 const result=spawnSync(process.execPath,['scripts/'+name],{stdio:'inherit',env:{...process.env,AUDIT_SITE:site},windowsHide:true});if(result.status!==0)process.exit(result.status||1);
}
