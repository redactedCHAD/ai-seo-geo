-- Separate, finite no-card evaluation entitlement. Never creates a Stripe subscription.
create table public.research_ff_campaigns (
 id uuid primary key default gen_random_uuid(), token_hash text not null unique check(length(token_hash)=64),
 active boolean not null default true, expires_at timestamptz not null,
 max_redemptions integer not null check(max_redemptions between 1 and 25),
 max_reserved_usd numeric not null default 25 check(max_reserved_usd>0 and max_reserved_usd<=25),
 reserved_usd numeric not null default 0 check(reserved_usd>=0 and reserved_usd<=max_reserved_usd),
 created_at timestamptz not null default now()
);
create table public.research_ff_redemptions (
 owner_id uuid primary key references auth.users(id), campaign_id uuid not null references research_ff_campaigns(id),
 identity_hash text not null unique check(length(identity_hash)=64), grant_id uuid not null unique references research_credit_grants(id),
 redeemed_at timestamptz not null default now(), expires_at timestamptz not null
);
alter table research_ff_campaigns enable row level security;
alter table research_ff_redemptions enable row level security;
revoke all on research_ff_campaigns,research_ff_redemptions from public,anon,authenticated;
grant all on research_ff_campaigns,research_ff_redemptions to service_role;

create function public.research_ff_redeem(p_owner uuid,p_token_hash text,p_identity_hash text) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare campaign research_ff_campaigns; prior research_ff_redemptions; started timestamptz; credit uuid; deadline timestamptz;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 perform research_assert_intake(p_owner);
 if not exists(select 1 from auth.users where id=p_owner and email_confirmed_at is not null) then raise exception 'verify_email';end if;
 if exists(select 1 from research_admins where owner_id=p_owner) then raise exception 'owner_already_unlimited';end if;
 select * into prior from research_ff_redemptions where owner_id=p_owner;
 if found then return jsonb_build_object('alreadyClaimed',true,'expiresAt',prior.expires_at,'credits',1);end if;
 if length(p_identity_hash)<>64 then raise exception 'invalid_identity';end if;
 select trial_started_at into started from research_profiles where id=p_owner for update;
 if not found then raise exception 'profile_missing';end if;
 if started is not null or exists(select 1 from research_ff_redemptions where identity_hash=p_identity_hash) then raise exception 'trial_already_used';end if;
 if exists(select 1 from research_subscriptions where owner_id=p_owner and status in ('active','trialing','past_due','unpaid','incomplete','paused')) then raise exception 'subscription_exists';end if;
 select * into campaign from research_ff_campaigns where token_hash=p_token_hash for update;
 if not found or not campaign.active or campaign.expires_at<=now() then raise exception 'invite_unavailable';end if;
 if (select count(*) from research_ff_redemptions where campaign_id=campaign.id)>=campaign.max_redemptions then raise exception 'invite_full';end if;
 deadline:=now()+interval '7 days';
 insert into research_credit_grants(owner_id,reference,kind,amount,expires_at) values(p_owner,'ff:'||p_owner,'trial',1,deadline) returning id into credit;
 insert into research_ff_redemptions(owner_id,campaign_id,identity_hash,grant_id,expires_at) values(p_owner,campaign.id,p_identity_hash,credit,deadline);
 update research_profiles set trial_started_at=now() where id=p_owner;
 return jsonb_build_object('alreadyClaimed',false,'expiresAt',deadline,'credits',1);
end;$$;
revoke all on function research_ff_redeem(uuid,text,text) from public,anon,authenticated;
grant execute on function research_ff_redeem(uuid,text,text) to service_role;

-- Keep the outer deletion/intake wrapper intact. The original paid/admin path is preserved.
create or replace function public.research_enqueue_before_deletion(p_owner uuid,p_url text,p_domain text,p_config jsonb,p_request uuid) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare existing uuid;grant_id uuid;site_id uuid;job_id uuid;sub_status text;admin boolean;family research_ff_redemptions;reservation numeric;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,0));
 select id into existing from research_jobs where owner_id=p_owner and request_key=p_request;if found then return existing;end if;
 if not exists(select 1 from auth.users where id=p_owner and email_confirmed_at is not null) then raise exception 'verify_email';end if;
 admin:=exists(select 1 from research_admins where owner_id=p_owner);
 if not admin then
  select status into sub_status from research_subscriptions where owner_id=p_owner;
  select * into family from research_ff_redemptions where owner_id=p_owner and expires_at>now();
  if (sub_status is null or sub_status not in ('trialing','active')) and family.owner_id is null then raise exception 'subscription_required';end if;
 end if;
 if (select count(*) from research_jobs where owner_id=p_owner and status in ('queued','running'))>=2 then raise exception 'concurrency_limit';end if;
 if not admin then
  select id into grant_id from research_credit_grants where owner_id=p_owner and expires_at>now() and used<amount order by expires_at for update limit 1;
  if not found then raise exception 'no_credits';end if;
  if grant_id=family.grant_id then
   reservation:=(p_config#>>'{plan,totalReserved}')::numeric;
   if reservation is null or not(reservation>0 and reservation<=1) then raise exception 'ff_quote_required';end if;
   if (select count(*) from research_jobs where credit_grant_id=grant_id and created_at>now()-interval '1 day')>=2 then raise exception 'ff_retry_limit';end if;
   update research_ff_campaigns set reserved_usd=reserved_usd+reservation where id=family.campaign_id and reserved_usd+reservation<=max_reserved_usd;
   if not found then raise exception 'ff_budget_limit';end if;
  end if;
  update research_credit_grants set used=used+1 where id=grant_id;
 end if;
 insert into research_sites(owner_id,url,domain) values(p_owner,p_url,p_domain) on conflict(owner_id,url) do update set domain=excluded.domain returning id into site_id;
 insert into research_jobs(owner_id,site_id,credit_grant_id,request_key,config,billing_exempt) values(p_owner,site_id,grant_id,p_request,p_config,admin) returning id into job_id;
 return job_id;
end;$$;
revoke all on function research_enqueue_before_deletion(uuid,text,text,jsonb,uuid) from public,anon,authenticated;
grant execute on function research_enqueue_before_deletion(uuid,text,text,jsonb,uuid) to service_role;
