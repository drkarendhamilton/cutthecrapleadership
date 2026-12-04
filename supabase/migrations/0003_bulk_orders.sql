-- =====================================================================
-- Bulk book orders: request form on the website, quotes and fulfilment
-- tracked in the Business Portal. Books are KDP author copies shipped
-- straight to the buyer; payment is collected with a Stripe invoice.
-- =====================================================================

-- Pricing the public form shows. Editable in the Business Portal.
insert into public.settings (key, value) values ('bulk_pricing', '{
  "list_price_cents": 1899,
  "min_qty": 10,
  "tiers": [ {"min": 10, "pct": 10}, {"min": 25, "pct": 20}, {"min": 100, "pct": 30} ],
  "tn_tax_rate": 9.75,
  "tax_shipping": true,
  "author_cost_cents": 299
}') on conflict (key) do nothing;

create policy "public bulk pricing" on public.settings for select using (key = 'bulk_pricing');
grant select on public.settings to anon;

create sequence if not exists public.bulk_quote_seq start 1001;

create table public.bulk_requests (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  -- from the buyer
  name             text not null,
  email            text not null,
  phone            text,
  organization     text,
  quantity         integer not null check (quantity between 10 and 999),
  ship_name        text not null,
  ship_line1       text not null,
  ship_line2       text,
  ship_city        text not null,
  ship_state       text not null,
  ship_zip         text not null,
  needed_by        date,
  tax_exempt       boolean not null default false,
  notes            text,
  -- managed by Karen
  status           text not null default 'new'
                   check (status in ('new','quoted','invoiced','paid','ordered','shipped','cancelled')),
  quote_number     integer,
  unit_price_cents integer,
  shipping_cents   integer,
  tax_rate         numeric(5,3),
  tax_cents        integer,
  total_cents      integer,
  kdp_cost_cents   integer,      -- what the author copies + KDP shipping cost Karen
  quoted_at        timestamptz,
  invoice_url      text,         -- Stripe hosted invoice link
  tracking         text,
  admin_notes      text
);

alter table public.bulk_requests enable row level security;

-- Anyone may submit a request, but only as a brand-new request with no prices filled in.
create policy "submit bulk request" on public.bulk_requests for insert to anon, authenticated
  with check (status = 'new' and quote_number is null and unit_price_cents is null
              and total_cents is null and invoice_url is null);
create policy "admin bulk requests" on public.bulk_requests for all
  using (public.is_admin()) with check (public.is_admin());

grant insert on public.bulk_requests to anon, authenticated;
grant select, update, delete on public.bulk_requests to authenticated;
grant all on public.bulk_requests to service_role;
grant usage on sequence public.bulk_quote_seq to authenticated;

-- Gives a request its quote number the first time it is quoted.
create or replace function public.assign_quote_number() returns trigger
language plpgsql as $$
begin
  if new.quote_number is null and new.status <> 'new' then
    new.quote_number := nextval('public.bulk_quote_seq');
  end if;
  return new;
end $$;
create trigger bulk_quote_number before update on public.bulk_requests
  for each row execute function public.assign_quote_number();
