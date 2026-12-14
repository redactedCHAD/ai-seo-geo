create table public.research_checkout_sessions(
 owner_id uuid primary key references auth.users(id) on delete cascade,
 token uuid not null default gen_random_uuid(),plan text not null check(plan in ('solo','agency')),
 session_id text,expires_at timestamptz not null default now()+interval '25 hours'
);
alter table public.research_checkout_sessions enable row level security;
revoke all on public.research_checkout_sessions from anon,authenticated;grant all on public.research_checkout_sessions to service_role;
create or replace function public.research_open_checkout(p_owner uuid,p_plan text) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare current_checkout research_checkout_sessions;
begin
 perform pg_advisory_xact_lock(hashtextextended('checkout:'||p_owner::text,0));
 if exists(select 1 from research_subscriptions where owner_id=p_owner and status in ('active','trialing','past_due','unpaid')) then raise exception 'subscription_exists';end if;
 select * into current_checkout from research_checkout_sessions where owner_id=p_owner and expires_at>now();
 if found then
  if current_checkout.plan<>p_plan then raise exception 'another_plan_checkout_open';end if;
  return jsonb_build_object('token',current_checkout.token,'session_id',current_checkout.session_id);
 end if;
 insert into research_checkout_sessions(owner_id,plan) values(p_owner,p_plan) on conflict(owner_id) do update set token=gen_random_uuid(),plan=excluded.plan,session_id=null,expires_at=now()+interval '25 hours' returning * into current_checkout;
 return jsonb_build_object('token',current_checkout.token,'session_id',null);
end;$$;
revoke all on function public.research_open_checkout(uuid,text) from public,anon,authenticated;
grant execute on function public.research_open_checkout(uuid,text) to service_role;
