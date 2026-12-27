create table if not exists public.research_lifecycle_email (
 id text primary key, owner_id uuid not null references auth.users(id), kind text not null,
 status text not null default 'pending', created_at timestamptz not null default now(),
 attempts integer not null default 0, lease_until timestamptz, provider_id text, error text
);
alter table public.research_lifecycle_email enable row level security;
revoke all on public.research_lifecycle_email from anon,authenticated;
grant all on public.research_lifecycle_email to service_role;
create or replace function public.research_queue_lifecycle() returns trigger language plpgsql security definer set search_path=public as $$
declare k text; ref text;
begin
 if tg_table_name='research_jobs' then
  if new.owner_id is not null and new.status in ('complete','partial') and old.status is distinct from new.status then
   insert into research_lifecycle_email(id,owner_id,kind) values('report:'||new.id,new.owner_id,'report_ready') on conflict do nothing;
  end if;
 else
  if tg_op='UPDATE' and old.status is not distinct from new.status then return new; end if;
  k=case new.status when 'trialing' then 'trial_started' when 'past_due' then 'payment_failed' when 'canceled' then 'subscription_canceled' when 'active' then 'subscription_active' else null end;
  if k is not null then
   ref=coalesce(new.stripe_subscription_id,'unknown')||':'||k||':'||coalesce(new.period_end::text,'none');
   insert into research_lifecycle_email(id,owner_id,kind) values(ref,new.owner_id,k) on conflict do nothing;
  end if;
 end if;
 return new;
end $$;
revoke all on function public.research_queue_lifecycle() from public;
create trigger research_job_email after update on public.research_jobs for each row execute function public.research_queue_lifecycle();
create trigger research_subscription_email after insert or update on public.research_subscriptions for each row execute function public.research_queue_lifecycle();
create or replace function public.research_claim_email() returns setof public.research_lifecycle_email language sql security definer set search_path=public as $$
 update research_lifecycle_email set status='sending',lease_until=now()+interval '5 minutes',attempts=attempts+1
 where id in (select id from research_lifecycle_email where (status='pending' or (status='sending' and lease_until<now())) and created_at>now()-interval '20 hours' and attempts<5 order by created_at for update skip locked limit 10) returning *;
$$;
revoke all on function public.research_claim_email() from public,anon,authenticated;
grant execute on function public.research_claim_email() to service_role;
