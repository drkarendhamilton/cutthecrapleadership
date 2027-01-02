-- 0050 PILOT TRACKER (Learning Reports tab of the Business Portal), January 2027
-- One row per organization invited to the free 90-Day Team Program pilot: where it stands, its dates,
-- and the written permissions needed before anything about it goes on the website.
-- Admin only. Nothing here sends email or publishes anything. Safe to run more than once.
create table if not exists public.pilots (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  organization    text not null check (length(trim(organization)) > 0),
  org_type        text not null default 'higher_ed' check (org_type in ('higher_ed','nonprofit','ministry','other')),
  contact_name    text,
  contact_email   text,
  leaders         smallint check (leaders between 1 and 500),
  status          text not null default 'invited' check (status in ('invited','interested','accepted','active','finished','declined')),
  invited_on      date,
  start_on        date,                          -- Day 1. Day 90 is worked out from it.
  org_id          uuid references public.organizations(id) on delete set null,
  testimonial     text,
  testimonial_ok_on date,                        -- the day they said yes in writing to each one
  listing_ok_on   date,
  results_ok_on   date,
  listed_on       date,                          -- the day they went on the website
  notes           text,
  -- never listed without a written yes
  constraint pilots_listed_needs_yes check (listed_on is null or listing_ok_on is not null),
  constraint pilots_active_needs_start check (status not in ('active','finished') or start_on is not null)
);
-- the day the welcome letters went to the team
alter table public.pilots add column if not exists welcomed_on date;
create unique index if not exists pilots_org on public.pilots (org_id) where org_id is not null;
alter table public.pilots enable row level security;
drop policy if exists "admin pilots" on public.pilots;
create policy "admin pilots" on public.pilots for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.pilots from anon;
grant select, insert, update, delete on public.pilots to authenticated;
grant all on public.pilots to service_role;
