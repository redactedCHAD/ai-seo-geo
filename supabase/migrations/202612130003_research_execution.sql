-- Durable claims never replay an uncertain external call after a worker dies.
alter table public.research_jobs add column if not exists checkpoint_path text;
alter table public.research_jobs add column if not exists checkpoint_sha256 text;
create or replace function public.research_claim(p_job uuid default null) returns setof public.research_jobs
language plpgsql security definer set search_path=public,pg_temp as $$
declare selected uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended('seogeogo-worker-slots',0));
 if (select count(*) from research_jobs where status='running' and lease_until>now())>=2 then return;end if;
 select id into selected from research_jobs where status='queued' and (p_job is null or id=p_job) order by created_at for update skip locked limit 1;
 if selected is null then return;end if;
 return query update research_jobs set status='running',lease_token=gen_random_uuid(),lease_until=now()+interval '2 minutes',updated_at=now() where id=selected returning *;
end;$$;
create or replace function public.research_checkpoint(p_job uuid,p_token uuid,p_path text,p_hash text) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 update research_jobs set checkpoint_path=p_path,checkpoint_sha256=p_hash,lease_until=now()+interval '2 minutes',updated_at=now() where id=p_job and status='running' and lease_token=p_token and lease_until>now();
 return found;
end;$$;
create or replace function public.research_finish(p_job uuid,p_token uuid,p_status text,p_summary jsonb,p_error text,p_artifacts jsonb) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare row research_jobs; artifact jsonb;
begin
 select * into row from research_jobs where id=p_job for update;
 if not found or row.status<>'running' or row.lease_token<>p_token or row.lease_until<=now() then return false;end if;
 if p_status not in ('complete','partial','failed') then raise exception 'invalid_completion_status';end if;
 if jsonb_array_length(p_artifacts)<>3 then raise exception 'incomplete_manifest';end if;
 for artifact in select * from jsonb_array_elements(p_artifacts) loop
  if artifact->>'kind' not in ('report','markdown','archive') or left(artifact->>'object_path',length(row.owner_id::text||'/'||row.id::text||'/'||p_token::text||'/'))<>row.owner_id::text||'/'||row.id::text||'/'||p_token::text||'/' then raise exception 'invalid_artifact';end if;
  insert into research_job_artifacts(job_id,owner_id,kind,object_path,bytes,sha256) values(row.id,row.owner_id,artifact->>'kind',artifact->>'object_path',(artifact->>'bytes')::bigint,artifact->>'sha256');
 end loop;
 update research_jobs set status=p_status,summary=p_summary,error=p_error,lease_until=null,updated_at=now() where id=p_job;
 if p_status='failed' then perform research_refund_failed(p_job);end if;
 return true;
end;$$;
create or replace function public.research_expire_stalled() returns integer
language plpgsql security definer set search_path=public,pg_temp as $$
declare stale research_jobs;total integer:=0;
begin
 for stale in select * from research_jobs where (status='running' and lease_until<now()) or (status='queued' and created_at<now()-interval '15 minutes') for update skip locked loop
  update research_jobs set status='failed',error='Worker stopped or did not start. Retained evidence is preserved; the report credit was returned. Uncertain provider calls were not replayed.',lease_until=null,updated_at=now() where id=stale.id;
  perform research_refund_failed(stale.id);total:=total+1;
 end loop;
 return total;
end;$$;
revoke all on function public.research_claim(uuid),public.research_checkpoint(uuid,uuid,text,text),public.research_finish(uuid,uuid,text,jsonb,text,jsonb),public.research_expire_stalled() from public,anon,authenticated;
grant execute on function public.research_claim(uuid),public.research_checkpoint(uuid,uuid,text,text),public.research_finish(uuid,uuid,text,jsonb,text,jsonb),public.research_expire_stalled() to service_role;
