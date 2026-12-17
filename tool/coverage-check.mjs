export function checkCoverage(calls,coverage){
 const observed=new Set(coverage.map(item=>item.key));
 const missing=calls.filter(call=>!observed.has(call.key)).map(call=>({key:call.key,step:call.step,source:call.source,endpoint:call.endpoint,label:call.label,status:'missing',error:'The planned source did not produce a recorded result.'}));
 return {planned:calls.length,accounted:calls.length-missing.length,missing};
}
