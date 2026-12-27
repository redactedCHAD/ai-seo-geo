// An explicit operator switch for the paid public cohort. Never infer access
// from a client role, a query parameter, or the presence of Stripe credentials.
export function publicPaidIntake(env=process.env){
 const key=env.STRIPE_SECRET_KEY||'';
 return env.PUBLIC_PAID_INTAKE_ENABLED==='true'&&env.HOSTED_RESEARCH_ENABLED==='true'&&env.APP_BILLING_ENABLED==='true'&&env.LIVE_BILLING_ENABLED==='true'&&key.startsWith('sk_live_');
}
