-- Existing operator research can be assigned to its verified owner's library
-- without inventing a subscription or consuming a trial credit.
alter table public.research_jobs alter column credit_grant_id drop not null;
alter table public.research_jobs add column if not exists origin text not null default 'hosted' check(origin in ('hosted','operator-import'));
alter table public.research_jobs add constraint research_hosted_credit_required check(origin='operator-import' or credit_grant_id is not null);
