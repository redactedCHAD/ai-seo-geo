-- Keep an interrupted provider request visible for cost reconciliation.
create index if not exists research_evidence_unresolved
 on public.research_evidence(started_at)
 where cost_actual is null and cost_estimate > 0;

create or replace function public.research_expire_stalled() returns integer
language plpgsql security definer set search_path=public,pg_temp as $$
declare stale research_jobs; total integer:=0;
begin
 for stale in select * from research_jobs
  where (status='running' and lease_until<now())
     or (status='queued' and created_at<now()-interval '15 minutes')
  for update skip locked loop
  update research_evidence
   set status=case when coalesce(cost_estimate,0)>0 then 'uncertain' else 'interrupted' end,
       finished_at=coalesce(finished_at,now()),
       error='Worker ended during this request. Verify the provider charge before replaying it.'
   where job_id=stale.id and status='pending';
  update research_jobs set status='failed',
   error='Worker stopped or did not start. Retained evidence is preserved; the report credit was returned. Uncertain provider calls were not replayed.',
   lease_until=null,updated_at=now() where id=stale.id;
  perform research_refund_failed(stale.id);total:=total+1;
 end loop;
 return total;
end;$$;
revoke all on function public.research_expire_stalled() from public,anon,authenticated;
grant execute on function public.research_expire_stalled() to service_role;
