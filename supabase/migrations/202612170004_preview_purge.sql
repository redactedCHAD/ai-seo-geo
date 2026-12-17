-- Called only after the private objects were removed by the retention worker.
-- A completed preview is never allowed to delete a customer account or report.
create function public.research_purge_expired_preview(p_preview uuid) returns boolean
language plpgsql security definer set search_path=public,pg_temp as $$
declare preview_row research_previews; job_row research_jobs;
begin
 select * into preview_row from research_previews where id=p_preview for update;
 if not found or preview_row.expires_at>=now() then return false;end if;
 select * into job_row from research_jobs where id=preview_row.job_id for update;
 if not found or job_row.origin<>'guest-preview' or job_row.status not in ('complete','partial','failed','interrupted') then return false;end if;
 delete from research_observations where run_id=job_row.id;
 delete from research_previews where id=preview_row.id;
 delete from research_jobs where id=job_row.id;
 delete from research_sites where id=job_row.site_id
  and not exists(select 1 from research_jobs where site_id=job_row.site_id);
 return true;
end;$$;
revoke all on function public.research_purge_expired_preview(uuid) from public,anon,authenticated;
grant execute on function public.research_purge_expired_preview(uuid) to service_role;
