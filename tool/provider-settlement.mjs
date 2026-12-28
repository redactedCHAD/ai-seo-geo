// Recognize explicit provider zero-cost refusals, never infer from missing headers.
export function explicitRefusalCost(endpoint,status,data){
 return endpoint==='dataforseo.google.domain.ranked_keywords'&&status===402&&data?.cost===0&&((data.status_code===40200&&data.tasks===null)||(Array.isArray(data.tasks)&&data.tasks.length>0&&data.tasks.every(t=>t.status_code===40200&&t.cost===0)))?0:null;
}
