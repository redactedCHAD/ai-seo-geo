-- Research-data deletion only. Identity and billing records remain separate.
create table public.research_deletion_requests(
 id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id),
 request_key uuid not null unique,status text not null default 'queued' check(status in ('queued','running','failed','complete','cancelled')),
 requested_at timestamptz not null default now(),execute_after timestamptz not null default now()+interval '24 hours',
 started_at timestamptz,completed_at timestamptz,lease_token uuid,attempts integer not null default 0,error text
);
create unique index research_one_deletion on research_deletion_requests(owner_id) where status in ('queued','running','failed');
alter table research_deletion_requests enable row level security;
revoke all on research_deletion_requests from anon,authenticated;grant select on research_deletion_requests to authenticated;grant all on research_deletion_requests to service_role;
create policy own_deletion_read on research_deletion_requests for select to authenticated using(owner_id=auth.uid());
alter table research_admin_events drop constraint research_admin_events_job_id_fkey;
alter table research_admin_events add constraint research_admin_events_job_id_fkey foreign key(job_id) references research_jobs(id) on delete set null;

create function public.research_request_deletion(p_owner uuid,p_request uuid) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare selected uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 if exists(select 1 from research_admins where owner_id=p_owner) then raise exception 'owner_account_protected';end if;
 select id into selected from research_deletion_requests where owner_id=p_owner and request_key=p_request;if found then return selected;end if;
 select id into selected from research_deletion_requests where owner_id=p_owner and status in ('queued','running','failed');if found then return selected;end if;
 if exists(select 1 from research_jobs where owner_id=p_owner and status in ('queued','running')) then raise exception 'research_in_progress';end if;
 if exists(select 1 from intel_jobs where owner_id=p_owner and status in ('queued','running')) then raise exception 'research_in_progress';end if;
 if exists(select 1 from research_subscriptions where owner_id=p_owner and status in ('active','trialing','past_due','unpaid','incomplete','paused')) then raise exception 'cancel_subscription_first';end if;
 insert into research_deletion_requests(owner_id,request_key) values(p_owner,p_request) returning id into selected;return selected;
end;$$;
create function public.research_cancel_deletion(p_owner uuid,p_id uuid) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 update research_deletion_requests set status='cancelled',completed_at=now() where id=p_id and owner_id=p_owner and status='queued' and started_at is null;return found;
end;$$;

create function public.research_assert_intake(p_owner uuid) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 if exists(select 1 from research_deletion_requests where owner_id=p_owner and status in ('queued','running','failed')) then raise exception 'data_deletion_pending';end if;
end;$$;
alter function research_enqueue(uuid,text,text,jsonb,uuid) rename to research_enqueue_before_deletion;
create function research_enqueue(p_owner uuid,p_url text,p_domain text,p_config jsonb,p_request uuid) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$begin perform research_assert_intake(p_owner);return research_enqueue_before_deletion(p_owner,p_url,p_domain,p_config,p_request);end;$$;
alter function research_reserve_upload(uuid,uuid,text,text,integer,text) rename to research_reserve_upload_before_deletion;
create function research_reserve_upload(p_owner uuid,p_id uuid,p_kind text,p_filename text,p_bytes integer,p_hash text) returns text
language plpgsql security definer set search_path=public,pg_temp as $$begin perform research_assert_intake(p_owner);return research_reserve_upload_before_deletion(p_owner,p_id,p_kind,p_filename,p_bytes,p_hash);end;$$;

create function public.research_claim_deletion(p_id uuid) returns setof research_deletion_requests
language plpgsql security definer set search_path=public,pg_temp as $$
declare item research_deletion_requests;
begin
 select * into item from research_deletion_requests where id=p_id;
 if not found then return;end if;
 perform pg_advisory_xact_lock(hashtextextended(item.owner_id::text,0));
 select * into item from research_deletion_requests where id=p_id for update;
 if item.status not in ('queued','failed') or item.execute_after>now() or item.attempts>=3 then return;end if;
 if exists(select 1 from research_jobs where owner_id=item.owner_id and status in ('queued','running')) then return;end if;
 if exists(select 1 from research_admins where owner_id=item.owner_id) then raise exception 'owner_account_protected';end if;
 return query update research_deletion_requests set status='running',started_at=coalesce(started_at,now()),lease_token=gen_random_uuid(),attempts=attempts+1,error=null where id=p_id returning *;
end;$$;
create function public.research_finish_deletion(p_id uuid,p_token uuid) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare item research_deletion_requests;
begin
 select * into item from research_deletion_requests where id=p_id and lease_token=p_token and status='running';if not found then return false;end if;
 perform pg_advisory_xact_lock(hashtextextended(item.owner_id::text,0));
 select * into item from research_deletion_requests where id=p_id and lease_token=p_token and status='running' for update;if not found then return false;end if;
 if exists(select 1 from research_jobs where owner_id=item.owner_id and status in ('queued','running')) then raise exception 'research_in_progress';end if;
 delete from research_observations where owner_id=item.owner_id;
 delete from research_previews where owner_id=item.owner_id;
 delete from research_jobs where owner_id=item.owner_id;
 delete from research_sites where owner_id=item.owner_id;
 delete from research_uploads where owner_id=item.owner_id;
 delete from research_plans where owner_id=item.owner_id;
 delete from intel_artifacts where job_id in (select id from intel_jobs where owner_id=item.owner_id);
 delete from intel_jobs where owner_id=item.owner_id;
 update research_deletion_requests set status='complete',completed_at=now(),lease_token=null where id=p_id;return true;
end;$$;
revoke all on function research_request_deletion(uuid,uuid),research_cancel_deletion(uuid,uuid),research_assert_intake(uuid),research_enqueue(uuid,text,text,jsonb,uuid),research_reserve_upload(uuid,uuid,text,text,integer,text),research_claim_deletion(uuid),research_finish_deletion(uuid,uuid) from public,anon,authenticated;
grant execute on function research_request_deletion(uuid,uuid),research_cancel_deletion(uuid,uuid),research_assert_intake(uuid),research_enqueue(uuid,text,text,jsonb,uuid),research_reserve_upload(uuid,uuid,text,text,integer,text),research_claim_deletion(uuid),research_finish_deletion(uuid,uuid) to service_role;
