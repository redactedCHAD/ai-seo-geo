import fs from 'node:fs/promises';
import {unseal,restoreDrill,hash} from './research-backup.mjs';
const file=process.argv[2];if(!file)throw Error('Usage: node ops/verify-backup.mjs <encrypted-backup.sggb>');
const key=process.env.RECOVERY_KEY_BASE64?Buffer.from(process.env.RECOVERY_KEY_BASE64,'base64'):await fs.readFile('.local/backups/recovery-key');
if(key.length!==32)throw Error('A 32-byte recovery key is required');
const bytes=await fs.readFile(file),result=await restoreDrill(unseal(bytes,key));
console.log(JSON.stringify({sha256:hash(bytes),passed:result.passed,tables:Object.keys(result.rows).length,objects:result.objectsVerified,scope:result.scope}));
