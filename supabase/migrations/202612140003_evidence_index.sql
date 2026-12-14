create table public.research_evidence(
 id uuid primary key,job_id uuid not null references public.research_jobs(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 source text not null,endpoint text not null,status text not null,bytes bigint,sha256 text,truncated boolean not null default false,
 started_at timestamptz not null,finished_at timestamptz,cost_estimate double precision,cost_actual double precision,call_id text,error text,object_path text
);
alter table public.research_evidence enable row level security;
revoke all on public.research_evidence from anon,authenticated;
grant select on public.research_evidence to authenticated;grant all on public.research_evidence to service_role;
create policy own_research_evidence on public.research_evidence for select to authenticated using(owner_id=auth.uid());
create index research_evidence_job on public.research_evidence(job_id,started_at);
