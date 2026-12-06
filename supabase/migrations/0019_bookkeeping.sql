-- Bookkeeping: receipts on expenses, other income (royalties, speaking), and a private receipts bucket.

alter table public.expenses add column if not exists paid_with text;
alter table public.expenses add column if not exists receipt_path text;

create table if not exists public.other_income (
  id           uuid primary key default gen_random_uuid(),
  received_on  date not null default current_date,
  source       text not null,
  category     text not null,
  amount_cents integer not null check (amount_cents >= 0),
  notes        text,
  receipt_path text,
  created_at   timestamptz not null default now()
);
alter table public.other_income enable row level security;
drop policy if exists "admin other income" on public.other_income;
create policy "admin other income" on public.other_income for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.other_income to authenticated;

-- Monthly profit now includes other income. New columns are added at the end so the view can be replaced in place.
create or replace view public.monthly_profit with (security_invoker = true) as
with web as (
  select date_trunc('month', paid_at)::date as month, sum(amount_total_cents) as cents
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

-- Private bucket for receipts and royalty statements (admin only).
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
on conflict (id) do nothing;
drop policy if exists "admin receipts" on storage.objects;
create policy "admin receipts" on storage.objects for all
  using (bucket_id = 'receipts' and public.is_admin())
  with check (bucket_id = 'receipts' and public.is_admin());

-- Known expense from this week.
insert into public.expenses (spent_on, vendor, category, amount_cents, notes)
select '2026-12-05', 'Draft2Digital', 'Publishing & distribution fees', 2000, 'Account activation fee (ebook distribution to Apple, B&N, libraries)'
where not exists (select 1 from public.expenses where vendor = 'Draft2Digital' and spent_on = '2026-12-05');
