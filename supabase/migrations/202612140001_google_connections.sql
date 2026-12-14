create table public.research_google_connections(
 owner_id uuid not null references auth.users(id) on delete cascade,
 provider text not null check(provider in ('gsc','ga4')),
 status text not null,resources jsonb not null default '[]',error_code text,
 snapshot_path text,checked_at timestamptz not null default now(),
 primary key(owner_id,provider)
);
alter table public.research_google_connections enable row level security;
revoke all on public.research_google_connections from anon,authenticated;
grant select on public.research_google_connections to authenticated;
grant all on public.research_google_connections to service_role;
create policy own_google_connections on public.research_google_connections for select to authenticated using(owner_id=auth.uid());

create table public.research_plans(
 id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id) on delete cascade,
 config jsonb not null,quote jsonb not null,expires_at timestamptz not null,created_at timestamptz not null default now()
);
alter table public.research_plans enable row level security;
revoke all on public.research_plans from anon,authenticated;
grant select on public.research_plans to authenticated;grant all on public.research_plans to service_role;
create policy own_research_plan on public.research_plans for select to authenticated using(owner_id=auth.uid());
create index research_plans_owner_date on public.research_plans(owner_id,created_at);
