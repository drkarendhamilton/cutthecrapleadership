-- 0045 SALES SYSTEM (Sales tab in the Business Portal), December 21 2026
-- Adds what the "Simple Sales System" plan (Dec 17) needs. Nothing here sends email.
-- Safe to run more than once.

-- Proposal follow-ups: when the quote went out and how many follow-ups have been sent (two at most).
alter table public.leads add column if not exists proposal_on      date;
alter table public.leads add column if not exists followups        smallint not null default 0;
alter table public.leads add column if not exists last_followup_on date;
-- Lead type. Left empty, the Portal works it out from the form the person used.
alter table public.leads add column if not exists lead_type        text;
alter table public.leads drop constraint if exists leads_lead_type_check;
alter table public.leads add constraint leads_lead_type_check check (lead_type is null or lead_type in ('course','speaking','organization'));
alter table public.leads drop constraint if exists leads_followups_check;
alter table public.leads add constraint leads_followups_check check (followups between 0 and 2);

-- One row each time Karen sends a personal note to someone on the "Warm today" list, or skips them,
-- so the same person is not shown twice for the same reason.
create table if not exists public.sales_touches (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email      text not null,                       -- always lower-case
  signal     text not null check (signal in ('assessment','buyer','finisher','organization')),
  action     text not null check (action in ('sent','skipped')),
  ref        text,                                -- the order, certificate or lead it was about
  note       text
);
create index if not exists sales_touches_email on public.sales_touches (email, signal);
alter table public.sales_touches enable row level security;
drop policy if exists "admin sales touches" on public.sales_touches;
create policy "admin sales touches" on public.sales_touches for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.sales_touches to authenticated;
grant all on public.sales_touches to service_role;
