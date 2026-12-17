-- Guest previews are accessible for 30 days. Customer reports are retained
-- until their owner requests deletion under the separate customer policy.
alter table public.research_previews
 alter column expires_at set default now()+interval '30 days';

-- Extend only links that are still valid. Do not silently revive expired links.
update public.research_previews
 set expires_at=created_at+interval '30 days'
 where expires_at>now()
   and expires_at<=created_at+interval '7 days 1 minute';
