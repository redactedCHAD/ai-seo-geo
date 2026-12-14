-- Searchable numeric warehouse alongside the full private raw archive.
create table public.research_observations(
 id uuid primary key,run_id uuid not null,evidence_id uuid,owner_id uuid references auth.users(id) on delete cascade,
 purpose text not null default 'research',source text not null,subject text not null,name text not null,
 value double precision not null,unit text not null,dimensions jsonb not null,observed_at timestamptz not null
);
alter table public.research_observations enable row level security;
revoke all on public.research_observations from anon,authenticated;
grant select on public.research_observations to authenticated;grant all on public.research_observations to service_role;
create policy own_observation_read on public.research_observations for select to authenticated using(owner_id=auth.uid());
create index research_observations_series on public.research_observations(subject,source,name,observed_at);
create index research_observations_run on public.research_observations(run_id);
create index research_observations_owner on public.research_observations(owner_id,purpose,observed_at);
