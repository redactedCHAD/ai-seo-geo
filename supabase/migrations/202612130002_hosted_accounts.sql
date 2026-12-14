-- Apply only to the separate SEO GEO GO project.
create table if not exists public.research_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '' check(length(display_name)<=120),
 created_at timestamptz not null default now(),
 trial_started_at timestamptz
);
create table if not exists public.research_subscriptions (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 stripe_customer_id text unique,
 stripe_subscription_id text unique,
 plan text check(plan in ('solo','agency')),
 status text not null default 'none',
 trial_end timestamptz,
 period_end timestamptz,
 cancel_at_period_end boolean not null default false,
 updated_at timestamptz not null default now()
);
create table if not exists public.research_credit_grants (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 reference text not null unique,
 kind text not null check(kind in ('trial','paid')),
 amount integer not null check(amount>0),
 used integer not null default 0 check(used>=0 and used<=amount),
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
create table if not exists public.research_sites (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 url text not null,
 domain text not null,
 label text not null default '',
 created_at timestamptz not null default now(),
 unique(owner_id,url)
);
create table if not exists public.research_jobs (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 site_id uuid not null references public.research_sites(id),
 credit_grant_id uuid not null references public.research_credit_grants(id),
 request_key uuid not null,
 status text not null default 'queued' check(status in ('queued','running','complete','partial','failed','interrupted')),
 config jsonb not null,
 summary jsonb,
 error text,
 lease_token uuid,
 lease_until timestamptz,
 credit_refunded boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(owner_id,request_key)
);
create table if not exists public.research_job_artifacts (
 id uuid primary key default gen_random_uuid(),
 job_id uuid not null references public.research_jobs(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('report','markdown','archive')),
 object_path text not null unique,
 bytes bigint not null check(bytes>=0),
 sha256 text not null,
 created_at timestamptz not null default now(),
 unique(job_id,kind)
);
create table if not exists public.research_stripe_events (
 id text primary key,
 type text not null,
 status text not null default 'pending',
 error text,
 created_at timestamptz not null default now(),
 processed_at timestamptz
);
create index if not exists research_jobs_owner_date on public.research_jobs(owner_id,created_at desc);
create index if not exists research_jobs_queue on public.research_jobs(status,created_at);
create index if not exists research_grants_owner_expiry on public.research_credit_grants(owner_id,expires_at);

alter table public.research_profiles enable row level security;
alter table public.research_subscriptions enable row level security;
alter table public.research_credit_grants enable row level security;
alter table public.research_sites enable row level security;
alter table public.research_jobs enable row level security;
alter table public.research_job_artifacts enable row level security;
alter table public.research_stripe_events enable row level security;
revoke all on public.research_profiles,public.research_subscriptions,public.research_credit_grants,public.research_sites,public.research_jobs,public.research_job_artifacts,public.research_stripe_events from anon,authenticated;
grant select on public.research_profiles,public.research_subscriptions,public.research_credit_grants,public.research_sites,public.research_jobs,public.research_job_artifacts to authenticated;
grant update(display_name) on public.research_profiles to authenticated;
grant all on public.research_profiles,public.research_subscriptions,public.research_credit_grants,public.research_sites,public.research_jobs,public.research_job_artifacts,public.research_stripe_events to service_role;
create policy own_profile_read on public.research_profiles for select to authenticated using(id=auth.uid());
create policy own_profile_edit on public.research_profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy own_subscription_read on public.research_subscriptions for select to authenticated using(owner_id=auth.uid());
create policy own_credit_read on public.research_credit_grants for select to authenticated using(owner_id=auth.uid());
create policy own_site_read on public.research_sites for select to authenticated using(owner_id=auth.uid());
create policy own_job_read on public.research_jobs for select to authenticated using(owner_id=auth.uid());
create policy own_artifact_read on public.research_job_artifacts for select to authenticated using(owner_id=auth.uid());

create or replace function public.research_new_user() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
 insert into public.research_profiles(id,display_name) values(new.id,left(coalesce(new.raw_user_meta_data->>'display_name',''),120)) on conflict do nothing;
 return new;
end;$$;
drop trigger if exists research_on_user_created on auth.users;
create trigger research_on_user_created after insert on auth.users for each row execute procedure public.research_new_user();

create or replace function public.research_trial_grant(p_owner uuid,p_subscription text,p_expires timestamptz) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare started timestamptz;
begin
 select trial_started_at into started from public.research_profiles where id=p_owner for update;
 if not found then raise exception 'profile_missing';end if;
 if started is not null then return false;end if;
 if p_expires<=now() then return false;end if;
 update public.research_profiles set trial_started_at=now() where id=p_owner;
 insert into public.research_credit_grants(owner_id,reference,kind,amount,expires_at) values(p_owner,'trial:'||p_subscription,'trial',1,p_expires) on conflict(reference) do nothing;
 return true;
end;$$;
create or replace function public.research_enqueue(p_owner uuid,p_url text,p_domain text,p_config jsonb,p_request uuid) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare existing uuid;grant_id uuid;site_id uuid;job_id uuid;sub_status text;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 select id into existing from public.research_jobs where owner_id=p_owner and request_key=p_request;if found then return existing;end if;
 if not exists(select 1 from auth.users where id=p_owner and email_confirmed_at is not null) then raise exception 'verify_email';end if;
 select status into sub_status from public.research_subscriptions where owner_id=p_owner;
 if sub_status is null or sub_status not in ('trialing','active') then raise exception 'subscription_required';end if;
 if (select count(*) from public.research_jobs where owner_id=p_owner and status in ('queued','running'))>=2 then raise exception 'concurrency_limit';end if;
 select id into grant_id from public.research_credit_grants where owner_id=p_owner and expires_at>now() and used<amount order by expires_at for update limit 1;
 if not found then raise exception 'no_credits';end if;
 insert into public.research_sites(owner_id,url,domain) values(p_owner,p_url,p_domain) on conflict(owner_id,url) do update set domain=excluded.domain returning id into site_id;
 update public.research_credit_grants set used=used+1 where id=grant_id;
 insert into public.research_jobs(owner_id,site_id,credit_grant_id,request_key,config) values(p_owner,site_id,grant_id,p_request,p_config) returning id into job_id;
 return job_id;
end;$$;
create or replace function public.research_refund_failed(p_job uuid) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare row public.research_jobs;
begin
 select * into row from public.research_jobs where id=p_job for update;
 if not found or row.credit_refunded or row.status<>'failed' then return false;end if;
 update public.research_credit_grants set used=greatest(0,used-1) where id=row.credit_grant_id;
 update public.research_jobs set credit_refunded=true where id=p_job;return true;
end;$$;
revoke all on function public.research_trial_grant(uuid,text,timestamptz),public.research_enqueue(uuid,text,text,jsonb,uuid),public.research_refund_failed(uuid) from public,anon,authenticated;
grant execute on function public.research_trial_grant(uuid,text,timestamptz),public.research_enqueue(uuid,text,text,jsonb,uuid),public.research_refund_failed(uuid) to service_role;
insert into storage.buckets(id,name,public,file_size_limit) values('research-reports','research-reports',false,52428800) on conflict(id) do nothing;
