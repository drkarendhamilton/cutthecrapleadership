-- Monthly Bills tab in the Business Portal.
-- Karen's recurring bills and income, with Business and Personal kept separate.
-- Admin only (same is_admin() rule as Bookkeeping). Students, team managers and the public can never read it.
-- Amounts are in cents. A blank amount means "fill in" or "varies" (see amount_note).

create table if not exists public.monthly_bills (
  id           uuid primary key default gen_random_uuid(),
  book         text not null default 'personal' check (book in ('business','personal')),
  kind         text not null default 'bill' check (kind in ('bill','income')),
  category     text not null default 'Other',   -- Home, Taxes, Insurance, Payment plans, Subscriptions, Software, Phone, Salary, Royalties, Sales, Other
  name         text not null,
  amount_cents integer,                          -- null = varies or not known yet
  amount_note  text,                             -- e.g. "about", "varies", "fill in"
  frequency    text not null default 'monthly' check (frequency in ('weekly','biweekly','monthly','quarterly','yearly','varies')),
  due          text,
  account      text,                             -- which bank account it comes out of / goes into, e.g. Langley, Navy Federal                             -- plain words: "1st", "24th", "Jan 15, Apr 15, Jun 15, Sep 15"
  status       text not null default 'active' check (status in ('active','review','cancel','ended')),
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.monthly_bills enable row level security;
drop policy if exists "admin monthly bills" on public.monthly_bills;
create policy "admin monthly bills" on public.monthly_bills for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.monthly_bills from anon;
grant select, insert, update, delete on public.monthly_bills to authenticated;

-- No rows are seeded here: this file is public on GitHub, so personal amounts never go in it.
-- The starting list is added from the signed-in Portal after this runs.
