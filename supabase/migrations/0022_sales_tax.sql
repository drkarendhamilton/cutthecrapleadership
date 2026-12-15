-- Tennessee sales tax: record the tax on each website sale, where the buyer is,
-- and the money Dr. K moves to tax savings or pays to the state.

-- On each order: the tax Stripe added at checkout (0 until Stripe Tax is on) and the buyer's state.
alter table public.orders add column if not exists tax_cents   integer not null default 0;
alter table public.orders add column if not exists buyer_state text;   -- two-letter state, e.g. 'TN'; null = not known
alter table public.orders add column if not exists buyer_postal text;

-- Money moved into the tax savings account, and payments made to Tennessee.
create table if not exists public.sales_tax_transfers (
  id           uuid primary key default gen_random_uuid(),
  moved_on     date not null default current_date,
  kind         text not null check (kind in ('set_aside', 'paid_state')),
  amount_cents integer not null check (amount_cents >= 0),
  period       text,          -- e.g. 'December 2026'
  notes        text,
  created_at   timestamptz not null default now()
);
alter table public.sales_tax_transfers enable row level security;
drop policy if exists "admin sales tax transfers" on public.sales_tax_transfers;
create policy "admin sales tax transfers" on public.sales_tax_transfers for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.sales_tax_transfers to authenticated;

-- Rate and checkout switch (admin only; editable in Portal > Settings).
-- collect_at_checkout stays false until Tennessee issues the sales tax account number.
insert into public.settings (key, value) values
  ('sales_tax', '{"state": "TN", "rate_percent": 9.75, "collect_at_checkout": false}')
on conflict (key) do nothing;

-- Sales tax collected is not income: take it out of website sales in the monthly profit view.
create or replace view public.monthly_profit with (security_invoker = true) as
with web as (
  select date_trunc('month', paid_at)::date as month, sum(amount_total_cents - tax_cents) as cents
  from public.orders where status in ('paid','partially_refunded') and livemode
  group by 1),
oth as (
  select date_trunc('month', received_on)::date as month, sum(amount_cents) as cents
  from public.other_income group by 1),
exp as (
  select date_trunc('month', spent_on)::date as month, sum(amount_cents) as cents
  from public.expenses group by 1),
months as (select month from web union select month from oth union select month from exp)
select m.month,
       coalesce(web.cents,0) + coalesce(oth.cents,0) as revenue_cents,
       coalesce(exp.cents,0) as expense_cents,
       coalesce(web.cents,0) + coalesce(oth.cents,0) - coalesce(exp.cents,0) as net_cents,
       coalesce(web.cents,0) as website_cents,
       coalesce(oth.cents,0) as other_income_cents
from months m
left join web on web.month = m.month
left join oth on oth.month = m.month
left join exp on exp.month = m.month
order by 1 desc;
