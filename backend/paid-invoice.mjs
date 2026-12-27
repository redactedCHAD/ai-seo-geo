export function earnsPaidCredits({current,eventType,subscriptionStatus,invoice}){
 return current===true&&eventType==='invoice.paid'&&subscriptionStatus==='active'&&invoice.status==='paid'&&invoice.amount_paid>0&&['subscription_create','subscription_cycle'].includes(invoice.billing_reason);
}
