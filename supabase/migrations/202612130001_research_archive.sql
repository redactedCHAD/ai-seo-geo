-- Separate private operator archive; no access for anonymous or authenticated public users.
create table if not exists public.research_archive_runs (
 id uuid primary key,
 domain text not null,
 url text not null,
 status text not null,
 purpose text not null default 'research',
 config jsonb not null,
 summary jsonb,
 source_created_at timestamptz not null,
 object_path text not null,
 sha256 text not null,
 archive_bytes bigint not null,
 raw_bytes bigint not null,
 schema_version integer not null default 1,
 synced_at timestamptz not null default now()
);
alter table public.research_archive_runs enable row level security;
revoke all on public.research_archive_runs from anon, authenticated;
grant all on public.research_archive_runs to service_role;
create index if not exists research_archive_domain_date on public.research_archive_runs(domain, source_created_at desc);
insert into storage.buckets(id,name,public,file_size_limit) values('research-archive','research-archive',false,52428800) on conflict(id) do nothing;
-- No client Storage policies. Only the server's service role syncs or reads archives.
-- Every archive includes exact CSV bytes, parsed rows, evidence bodies, provenance,
-- failures, findings, events and all report versions. SHA-256 verifies the uncompressed bundle.
