import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));try{process.loadEnvFile(path.join(root,'.env'));}catch(e){if(e.code!=='ENOENT')throw e;}
const base=path.resolve(process.env.TOOL_DATA_DIR||path.join(root,'.local','research')),database=path.join(base,'research.sqlite');if(!existsSync(database))throw Error('No local research database yet');const backups=path.join(base,'backups');mkdirSync(backups,{recursive:true});const target=path.join(backups,'research-'+new Date().toISOString().replace(/[:.]/g,'-')+'.sqlite');if(path.dirname(target)!==backups)throw Error('Invalid backup path');const db=new DatabaseSync(database);db.exec(`VACUUM INTO '${target.replaceAll("'","''")}'`);db.close();console.log('Consistent SQLite backup saved to '+target);
