create table public.research_admins(owner_id uuid primary key references auth.users(id) on delete cascade,created_at timestamptz not null default now());
alter table public.research_admins enable row level security;
revoke all on public.research_admins from anon,authenticated;grant select on public.research_admins to authenticated;grant all on public.research_admins to service_role;
create policy own_admin_flag on public.research_admins for select to authenticated using(owner_id=auth.uid());
alter table public.research_jobs add column billing_exempt boolean not null default false;
alter table public.research_jobs drop constraint research_jobs_origin_check;
alter table public.research_jobs add constraint research_jobs_origin_check check(origin in ('hosted','operator-import','guest-preview'));
alter table public.research_jobs drop constraint research_hosted_credit_required;
alter table public.research_jobs add constraint research_hosted_credit_required check(origin in ('operator-import','guest-preview') or billing_exempt or credit_grant_id is not null);
create or replace function public.research_enqueue(p_owner uuid,p_url text,p_domain text,p_config jsonb,p_request uuid) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare existing uuid;grant_id uuid;site_id uuid;job_id uuid;sub_status text;admin boolean;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 select id into existing from research_jobs where owner_id=p_owner and request_key=p_request;if found then return existing;end if;
 if not exists(select 1 from auth.users where id=p_owner and email_confirmed_at is not null) then raise exception 'verify_email';end if;
 admin:=exists(select 1 from research_admins where owner_id=p_owner);
 if not admin then
  select status into sub_status from research_subscriptions where owner_id=p_owner;
  if sub_status is null or sub_status not in ('trialing','active') then raise exception 'subscription_required';end if;
 end if;
 if (select count(*) from research_jobs where owner_id=p_owner and status in ('queued','running'))>=2 then raise exception 'concurrency_limit';end if;
 if not admin then
  select id into grant_id from research_credit_grants where owner_id=p_owner and expires_at>now() and used<amount order by expires_at for update limit 1;
  if not found then raise exception 'no_credits';end if;
  update research_credit_grants set used=used+1 where id=grant_id;
 end if;
 insert into research_sites(owner_id,url,domain) values(p_owner,p_url,p_domain) on conflict(owner_id,url) do update set domain=excluded.domain returning id into site_id;
 insert into research_jobs(owner_id,site_id,credit_grant_id,request_key,config,billing_exempt) values(p_owner,site_id,grant_id,p_request,p_config,admin) returning id into job_id;
 return job_id;
end;$$;
create function public.research_configure(p_job uuid,p_token uuid,p_config jsonb) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
begin
 update research_jobs set config=p_config,updated_at=now() where id=p_job and lease_token=p_token and status='running' and lease_until>now();return found;
end;$$;
revoke all on function public.research_configure(uuid,uuid,jsonb) from public,anon,authenticated;grant execute on function public.research_configure(uuid,uuid,jsonb) to service_role;
create table public.research_previews(
 id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id),job_id uuid not null unique references research_jobs(id),request_key uuid not null unique,
 token_hash text not null check(length(token_hash)=64),ip_hash text not null check(length(ip_hash)=64),reserved_usd double precision not null check(reserved_usd>0 and reserved_usd<=1),actual_usd double precision,
 created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '7 days'
);
create index research_previews_usage on research_previews(created_at,ip_hash);
alter table research_previews enable row level security;revoke all on research_previews from anon,authenticated;grant all on research_previews to service_role;
create function public.research_preview_enqueue(p_owner uuid,p_url text,p_config jsonb,p_request uuid,p_token text,p_ip text,p_reserved double precision) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare previous uuid;site uuid;job uuid;preview uuid;usage double precision;
begin
 perform pg_advisory_xact_lock(hashtextextended('seogeogo-guest-previews',0));
 select id into previous from research_previews where request_key=p_request;if found then return previous;end if;
 if length(p_token)<>64 or length(p_ip)<>64 or p_reserved<=0 or p_reserved>1 then raise exception 'invalid_preview';end if;
 if (select count(*) from research_previews where created_at>=date_trunc('day',now()) and ip_hash=p_ip)>=3 then raise exception 'preview_ip_limit';end if;
 if (select count(*) from research_previews where created_at>=date_trunc('day',now()))>=6 then raise exception 'preview_daily_limit';end if;
 if (select count(*) from research_jobs where origin='guest-preview' and status in ('queued','running'))>=2 then raise exception 'preview_busy';end if;
 select coalesce(sum(case when j.status in ('queued','running') then p.reserved_usd else coalesce(p.actual_usd,p.reserved_usd) end),0) into usage from research_previews p join research_jobs j on j.id=p.job_id where p.created_at>=date_trunc('day',now());
 if usage+p_reserved>2 then raise exception 'preview_spend_limit';end if;
 insert into research_sites(owner_id,url,domain) values(p_owner,p_url,p_config->>'domain') on conflict(owner_id,url) do update set domain=excluded.domain returning id into site;
 insert into research_jobs(owner_id,site_id,request_key,config,origin) values(p_owner,site,p_request,p_config,'guest-preview') returning id into job;
 insert into research_previews(owner_id,job_id,request_key,token_hash,ip_hash,reserved_usd) values(p_owner,job,p_request,p_token,p_ip,p_reserved) returning id into preview;
 return preview;
end;$$;
revoke all on function public.research_preview_enqueue(uuid,text,jsonb,uuid,text,text,double precision) from public,anon,authenticated;grant execute on function public.research_preview_enqueue(uuid,text,jsonb,uuid,text,text,double precision) to service_role;
create function public.research_preview_settlement() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if new.origin='guest-preview' and new.status in ('complete','partial','failed') then
  update research_previews set actual_usd=case when new.summary->>'costsComplete'='true' then (new.summary->>'knownActualUsd')::double precision else null end where job_id=new.id;
 end if;return new;
end;$$;
create trigger preview_settlement after update of status,summary on research_jobs for each row execute function research_preview_settlement();
