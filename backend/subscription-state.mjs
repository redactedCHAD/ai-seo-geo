export const cancellationFields=sub=>({cancel_at_period_end:!!sub.cancel_at_period_end,cancel_at:sub.cancel_at?new Date(sub.cancel_at*1000).toISOString():null});
