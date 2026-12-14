create function public.research_checkpoint_v2(p_job uuid,p_token uuid,p_path text,p_hash text,p_progress jsonb) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 update research_jobs set checkpoint_path=p_path,checkpoint_sha256=p_hash,summary=jsonb_build_object('progress',p_progress),lease_until=now()+interval '2 minutes',updated_at=now()
 where id=p_job and status='running' and lease_token=p_token and lease_until>now();return found;
end;$$;
create function public.research_heartbeat(p_job uuid,p_token uuid) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 update research_jobs set lease_until=now()+interval '2 minutes',updated_at=now() where id=p_job and status='running' and lease_token=p_token and lease_until>now();return found;
end;$$;
revoke all on function public.research_checkpoint_v2(uuid,uuid,text,text,jsonb),public.research_heartbeat(uuid,uuid) from public,anon,authenticated;
grant execute on function public.research_checkpoint_v2(uuid,uuid,text,text,jsonb),public.research_heartbeat(uuid,uuid) to service_role;
