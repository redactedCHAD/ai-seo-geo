-- Separate product tables; no Pathworthy data or policies are changed.
begin;
create table public.intel_jobs(id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id),site_key text not null check(site_key in ('distropixel','seolittleton')),request_id uuid not null,status text not null default 'queued' check(status in ('queued','running','complete','failed')),created_at timestamptz not null default now(),completed_at timestamptz,lease_token uuid,lease_until timestamptz,attempts integer not null default 0,error_message text,unique(owner_id,request_id));
create table public.intel_artifacts(id uuid primary key default gen_random_uuid(),job_id uuid not null references public.intel_jobs(id),kind text not null,object_path text not null unique,filename text not null,bytes bigint not null check(bytes>=0));
alter table public.intel_jobs enable row level security;
alter table public.intel_artifacts enable row level security;
create policy own_intel_jobs on public.intel_jobs for select to authenticated using(owner_id=auth.uid());
create policy own_intel_artifacts on public.intel_artifacts for select to authenticated using(exists(select 1 from public.intel_jobs j where j.id=job_id and j.owner_id=auth.uid() and j.status='complete'));
grant select on public.intel_jobs,public.intel_artifacts to authenticated;
grant all on public.intel_jobs,public.intel_artifacts to service_role;
insert into storage.buckets(id,name,public,file_size_limit)values('intel-outputs','intel-outputs',false,52428800);
create function public.intel_enqueue(p_owner uuid,p_site text,p_request uuid)returns uuid language plpgsql security definer set search_path=public as $$
declare result uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 select id into result from intel_jobs where owner_id=p_owner and request_id=p_request;
 if found then return result;end if;
 if(select count(*) from intel_jobs where owner_id=p_owner and(status in('queued','running')or created_at>now()-interval '1 day'))>=3 then raise exception 'Daily job allowance reached';end if;
 insert into intel_jobs(owner_id,site_key,request_id)values(p_owner,p_site,p_request)returning id into result;return result;
end $$;
create function public.intel_claim()returns setof public.intel_jobs language plpgsql security definer set search_path=public as $$
declare picked uuid;
begin
 update intel_jobs set status='failed',error_message='Report worker could not complete this job',lease_token=null,lease_until=null where status='running'and lease_until<now()and attempts>=3;
 select id into picked from intel_jobs where status='queued'or(status='running'and lease_until<now()and attempts<3) order by created_at for update skip locked limit 1;
 if picked is null then return;end if;
 return query update intel_jobs set status='running',lease_token=gen_random_uuid(),lease_until=now()+interval '20 minutes',attempts=attempts+1 where id=picked returning *;
end $$;
create function public.intel_finish(p_job uuid,p_lease uuid,p_artifacts jsonb)returns boolean language plpgsql security definer set search_path=public as $$
declare job intel_jobs;item jsonb;
begin
 select * into job from intel_jobs where id=p_job for update;
 if not found or job.status<>'running'or job.lease_token is distinct from p_lease or job.lease_until<=now()then return false;end if;
 if jsonb_typeof(p_artifacts)<>'array'or jsonb_array_length(p_artifacts)<>3 then raise exception 'Invalid output manifest';end if;
 for item in select value from jsonb_array_elements(p_artifacts)loop
 if(item->>'object_path')not like job.owner_id||'/'||job.id||'/'||p_lease||'/%' then raise exception 'Wrong output path';end if;
 insert into intel_artifacts(job_id,kind,object_path,filename,bytes)values(job.id,item->>'kind',item->>'object_path',item->>'filename',(item->>'bytes')::bigint);
 end loop;
 update intel_jobs set status='complete',completed_at=now(),lease_token=null,lease_until=null where id=job.id;return true;
end $$;
revoke all on function public.intel_enqueue(uuid,text,uuid),public.intel_claim(),public.intel_finish(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.intel_enqueue(uuid,text,uuid),public.intel_claim(),public.intel_finish(uuid,uuid,jsonb) to service_role;
commit;
