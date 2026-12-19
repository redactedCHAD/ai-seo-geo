export function billingTiming(sub,format=value=>new Date(value).toLocaleDateString()){
 if(sub?.cancel_at)return 'Access ends '+format(sub.cancel_at);
 if(sub?.cancel_at_period_end&&sub.period_end)return 'Access ends '+format(sub.period_end);
 if(sub?.trial_end&&sub.status==='trialing')return 'Trial ends '+format(sub.trial_end);
 if(sub?.period_end)return 'Renews '+format(sub.period_end);
 return 'Choose a plan to begin';
}
