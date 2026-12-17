alter table public.research_admin_events drop constraint research_admin_events_action_check;
alter table public.research_admin_events add constraint research_admin_events_action_check
 check (action in ('support_note','cost_reconciled'));

create function public.research_reconcile_cost(
 p_actor uuid,p_evidence uuid,p_actual double precision,p_call_id text,p_reason text,p_request uuid
) returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare record public.research_evidence; job_status text;
begin
 if not exists(select 1 from research_admins where owner_id=p_actor) then raise exception 'admin_required';end if;
 if p_request is null or p_actual is null or p_actual<0 or p_actual>10
    or length(trim(coalesce(p_reason,'')))<20 or length(p_reason)>850
    or length(coalesce(p_call_id,''))>200 then raise exception 'invalid_reconciliation';end if;
 if exists(select 1 from research_admin_events where request_key=p_request and actor_id=p_actor and action='cost_reconciled') then return true;end if;
 select * into record from research_evidence where id=p_evidence for update;
 if not found or record.cost_actual is not null or coalesce(record.cost_estimate,0)<=0 then raise exception 'not_unresolved';end if;
 select status into job_status from research_jobs where id=record.job_id;
 if job_status not in ('complete','partial','failed','interrupted') then raise exception 'job_not_terminal';end if;
 update research_evidence set cost_actual=p_actual,
  call_id=coalesce(nullif(trim(p_call_id),''),call_id)
  where id=p_evidence;
 insert into research_admin_events(actor_id,job_id,action,reason,request_key)
 values(p_actor,record.job_id,'cost_reconciled',
  'Evidence '||p_evidence::text||' · USD '||p_actual::text||' · '||trim(p_reason),p_request);
 return true;
end;$$;
revoke all on function public.research_reconcile_cost(uuid,uuid,double precision,text,text,uuid) from public,anon,authenticated;
grant execute on function public.research_reconcile_cost(uuid,uuid,double precision,text,text,uuid) to service_role;
