import {db} from '../app-runtime.mjs';
import {loadOperationalAlerts,sendOperationalAlert} from '../operations-health.mjs';

export default async()=>{
 const alerts=await loadOperationalAlerts(db());
 if(!alerts.length)return;
 console.warn('Research operations need review:',JSON.stringify(alerts));
 if(process.env.OPS_ALERTS_ENABLED!=='true')return;
 const id=await sendOperationalAlert({apiKey:process.env.RESEND_API_KEY,to:process.env.OPS_ALERT_EMAIL});
 console.log('Owner operations alert accepted:',Boolean(id));
};
export const config={schedule:'15 9 * * *'};
