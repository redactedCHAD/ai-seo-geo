import {db} from '../app-runtime.mjs';
import {purgeExpiredPreviews} from '../preview-retention.mjs';

export default async()=>{
 const enabled=process.env.GUEST_RETENTION_PURGE_ENABLED==='true'&&process.env.BACKUP_RESTORE_VERIFIED==='true';
 const result=await purgeExpiredPreviews(db(),{enabled});
 console.log('Guest preview retention:',JSON.stringify(result));
};
export const config={schedule:'0 8 * * *'};
