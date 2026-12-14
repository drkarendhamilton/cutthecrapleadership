-- Signed paperback: a physical product shipped by Dr. K (free USPS Media Mail, U.S. only).
alter table public.products add column if not exists ships boolean not null default false;
alter table public.orders   add column if not exists shipping jsonb;          -- { name, line1, line2, city, state, postal_code, country }
alter table public.orders   add column if not exists shipped_at timestamptz;  -- set from the Portal when mailed

insert into public.products (slug, title, subtitle, kind, price_cents, status, sort_order, ships)
values ('signed-paperback', 'Signed Paperback: Cut the Crap Leadership™',
        'Signed by Dr. Karen Hamilton and mailed to you. Free U.S. shipping by USPS Media Mail.',
        'book', 2499, 'coming_soon', 5, true)
on conflict (slug) do update set ships = true;
