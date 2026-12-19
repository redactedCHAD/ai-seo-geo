-- Newer Stripe portal cancellations can use cancel_at with cancel_at_period_end=false.
alter table public.research_subscriptions add column cancel_at timestamptz;
