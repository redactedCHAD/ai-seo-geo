create table public.research_uploads(
 id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('gsc','ga4')),filename text not null,bytes integer not null check(bytes between 1 and 2000000),
 sha256 text not null,object_path text not null unique,status text not null default 'pending' check(status in ('pending','ready','failed')),
 metadata jsonb,created_at timestamptz not null default now()
);
alter table public.research_uploads enable row level security;
revoke all on public.research_uploads from anon,authenticated;
grant select on public.research_uploads to authenticated;grant all on public.research_uploads to service_role;
create policy own_upload_read on public.research_uploads for select to authenticated using(owner_id=auth.uid());
create index research_uploads_owner_date on public.research_uploads(owner_id,created_at);
create or replace function public.research_reserve_upload(p_owner uuid,p_id uuid,p_kind text,p_filename text,p_bytes integer,p_hash text) returns text
language plpgsql security definer set search_path=public,pg_temp as $$
declare target text;
begin
 perform pg_advisory_xact_lock(hashtextextended('uploads:'||p_owner::text,0));
 if (select count(*) from research_uploads where owner_id=p_owner and created_at>now()-interval '1 day')>=10 then raise exception 'daily_upload_limit';end if;
 target:=p_owner::text||'/uploads/'||p_id::text||'.csv';
 insert into research_uploads(id,owner_id,kind,filename,bytes,sha256,object_path) values(p_id,p_owner,p_kind,left(p_filename,160),p_bytes,p_hash,target);
 return target;
end;$$;
revoke all on function public.research_reserve_upload(uuid,uuid,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.research_reserve_upload(uuid,uuid,text,text,integer,text) to service_role;
