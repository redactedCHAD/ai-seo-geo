create table public.research_admin_events (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid not null references auth.users(id),
 job_id uuid references public.research_jobs(id),
 action text not null check (action in ('support_note')),
 reason text not null check (length(reason) between 12 and 1000),
 request_key uuid not null unique,
 created_at timestamptz not null default now()
);
create index research_admin_events_recent on public.research_admin_events(created_at desc);
alter table public.research_admin_events enable row level security;
revoke all on public.research_admin_events from anon, authenticated;
grant all on public.research_admin_events to service_role;
