-- =====================================================================
-- Cut the CRAP Leadership(TM) Academy: Phase One core schema
-- Run once in Supabase: Dashboard > SQL Editor > paste > Run.
-- Every table has row-level security ON. Students see only their own
-- records; only accounts with role = 'admin' can manage the business.
-- Payments are written ONLY by the stripe-webhook function (service key).
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Accounts ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  role        text not null default 'student' check (role in ('student','customer','admin')),
  organization text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- New sign-ups get a profile automatically.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Students may edit their own name, never their role.
create or replace function public.protect_role() returns trigger
language plpgsql as $$
begin
  -- auth.uid() is null in the SQL Editor and for the server's service key.
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only an administrator can change account roles';
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_role();

-- ---------- Catalog ----------
create table public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  subtitle      text,
  description   text,
  kind          text not null check (kind in ('course','program','bundle','digital','membership','book','service')),
  price_cents   integer not null default 0 check (price_cents >= 0),
  currency      text not null default 'usd',
  billing       text not null default 'one_time' check (billing in ('one_time','monthly','yearly')),
  image_url     text,
  status        text not null default 'draft' check (status in ('draft','published','archived')),
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- A bundle or program grants several products.
create table public.product_grants (
  product_id         uuid references public.products(id) on delete cascade,
  granted_product_id uuid references public.products(id) on delete cascade,
  primary key (product_id, granted_product_id)
);

create table public.discount_codes (
  id            uuid primary key default gen_random_uuid(),
  code          text unique not null,
  percent_off   integer check (percent_off between 1 and 100),
  amount_off_cents integer check (amount_off_cents > 0),
  max_uses      integer,
  times_used    integer not null default 0,
  expires_at    timestamptz,
  active        boolean not null default true,
  stripe_coupon_id text,
  created_at    timestamptz not null default now(),
  check (percent_off is not null or amount_off_cents is not null)
);

-- ---------- Courses ----------
create table public.courses (
  id              uuid primary key default gen_random_uuid(),
  product_id      uuid references public.products(id) on delete set null,
  slug            text unique not null,
  title           text not null,
  summary         text,
  instructional_hours numeric(5,2) not null default 0,
  passing_score   integer not null default 80 check (passing_score between 0 and 100),
  status          text not null default 'draft' check (status in ('draft','published','archived')),
  created_at      timestamptz not null default now()
);

create table public.modules (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses(id) on delete cascade,
  position    integer not null,
  title       text not null,
  objectives  text[] not null default '{}',
  unique (course_id, position)
);

create table public.lessons (
  id          uuid primary key default gen_random_uuid(),
  module_id   uuid not null references public.modules(id) on delete cascade,
  position    integer not null,
  title       text not null,
  kind        text not null default 'reading' check (kind in ('reading','video','activity','self_check','quiz','scenario','download')),
  body        jsonb not null default '{}',     -- reading text, activity steps, quiz questions
  video_id    text,                            -- protected video library id
  minutes     integer not null default 10,
  is_preview  boolean not null default false,  -- free sample lesson
  unique (module_id, position)
);

-- ---------- Commerce ----------
create table public.orders (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references public.profiles(id) on delete set null,
  email              text not null,
  status             text not null default 'pending' check (status in ('pending','paid','refunded','partially_refunded','failed')),
  amount_total_cents integer not null default 0,
  currency           text not null default 'usd',
  stripe_session_id  text unique,
  stripe_payment_intent text,
  discount_code      text,
  referral_source    text,      -- e.g. youtube:<video id>
  livemode           boolean not null default false,
  created_at         timestamptz not null default now(),
  paid_at            timestamptz
);

create table public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  title       text not null,
  unit_cents  integer not null,
  quantity    integer not null default 1
);

-- What a person may access. Created only by verified payment or by an admin.
create table public.entitlements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  source      text not null check (source in ('purchase','free','admin_grant','membership','corporate')),
  order_id    uuid references public.orders(id) on delete set null,
  active      boolean not null default true,
  granted_at  timestamptz not null default now(),
  expires_at  timestamptz,
  unique (user_id, product_id)
);

create table public.lesson_progress (
  user_id      uuid not null references auth.users(id) on delete cascade,
  lesson_id    uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  score        integer,
  primary key (user_id, lesson_id)
);

-- Stripe events already processed (makes the webhook safe to retry).
create table public.stripe_events (
  id           text primary key,
  type         text not null,
  processed_at timestamptz not null default now()
);

-- ---------- Business ----------
create table public.expenses (
  id           uuid primary key default gen_random_uuid(),
  spent_on     date not null default current_date,
  vendor       text not null,
  category     text not null,
  amount_cents integer not null check (amount_cents >= 0),
  recurring    text check (recurring in ('monthly','yearly')),
  notes        text,
  created_at   timestamptz not null default now()
);

create table public.settings (
  key   text primary key,
  value jsonb not null
);
insert into public.settings (key, value) values
  ('default_passing_score', '80'),
  ('store_open', 'false');

create table public.audit_log (
  id         bigint generated always as identity primary key,
  actor      uuid,
  action     text not null,
  detail     jsonb,
  created_at timestamptz not null default now()
);

-- ---------- Helper: does the signed-in person own this product? ----------
create or replace function public.has_access(p_product uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.entitlements e
    where e.user_id = auth.uid() and e.active
      and (e.expires_at is null or e.expires_at > now())
      and (e.product_id = p_product
           or e.product_id in (select product_id from public.product_grants where granted_product_id = p_product))
  );
$$;

-- ---------- Row-level security ----------
alter table public.profiles        enable row level security;
alter table public.products        enable row level security;
alter table public.product_grants  enable row level security;
alter table public.discount_codes  enable row level security;
alter table public.courses         enable row level security;
alter table public.modules         enable row level security;
alter table public.lessons         enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;
alter table public.entitlements    enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.stripe_events   enable row level security;
alter table public.expenses        enable row level security;
alter table public.settings        enable row level security;
alter table public.audit_log       enable row level security;

-- Profiles
create policy "own profile read"   on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update using (id = auth.uid() or public.is_admin());

-- Catalog: anyone sees published items; admins manage everything.
create policy "public catalog"   on public.products for select using (status = 'published' or public.is_admin());
create policy "admin products"   on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "public grants"    on public.product_grants for select using (true);
create policy "admin grants"     on public.product_grants for all using (public.is_admin()) with check (public.is_admin());
create policy "admin discounts"  on public.discount_codes for all using (public.is_admin()) with check (public.is_admin());

-- Courses: outlines are public once published; lesson CONTENT needs access.
create policy "public courses"  on public.courses for select using (status = 'published' or public.is_admin());
create policy "admin courses"   on public.courses for all using (public.is_admin()) with check (public.is_admin());
create policy "public modules"  on public.modules for select using (
  exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.is_admin())));
create policy "admin modules"   on public.modules for all using (public.is_admin()) with check (public.is_admin());
create policy "lessons for owners" on public.lessons for select using (
  is_preview or exists (
    select 1 from public.modules m join public.courses c on c.id = m.course_id
    where m.id = module_id and public.has_access(c.product_id)));
create policy "admin lessons"   on public.lessons for all using (public.is_admin()) with check (public.is_admin());

-- Orders and access: read your own; only admins (and the webhook's service key) write.
create policy "own orders"        on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "admin orders"      on public.orders for update using (public.is_admin());
create policy "own order items"   on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "own entitlements"  on public.entitlements for select using (user_id = auth.uid() or public.is_admin());
create policy "admin entitlements" on public.entitlements for all using (public.is_admin()) with check (public.is_admin());

-- Progress: students record their own completions, only for lessons they can open.
create policy "own progress read"  on public.lesson_progress for select using (user_id = auth.uid() or public.is_admin());
create policy "own progress write" on public.lesson_progress for insert with check (
  user_id = auth.uid() and exists (select 1 from public.lessons l where l.id = lesson_id));

-- Admin-only business tables (stripe_events has no policies: service key only).
create policy "admin expenses" on public.expenses  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin settings" on public.settings  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin audit"    on public.audit_log for select using (public.is_admin());

-- ---------- Reporting view: net operating profit by month ----------
create or replace view public.monthly_profit with (security_invoker = true) as
with rev as (
  select date_trunc('month', paid_at)::date as month, sum(amount_total_cents) as revenue_cents
  from public.orders where status in ('paid','partially_refunded') and livemode
  group by 1),
exp as (
  select date_trunc('month', spent_on)::date as month, sum(amount_cents) as expense_cents
  from public.expenses group by 1)
select coalesce(rev.month, exp.month) as month,
       coalesce(revenue_cents,0) as revenue_cents,
       coalesce(expense_cents,0) as expense_cents,
       coalesce(revenue_cents,0) - coalesce(expense_cents,0) as net_cents
from rev full join exp on rev.month = exp.month
order by 1 desc;

-- ---------- API permissions ----------
-- The project does not expose new tables automatically, so each one is granted
-- here. Row-level security above still decides which ROWS each person sees.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products, public.product_grants, public.courses, public.modules, public.lessons to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.monthly_profit to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on function public.is_admin(), public.has_access(uuid) to anon, authenticated;

-- ---------- First administrator ----------
-- After you create your own account on the site's login page, run this once
-- (replace the email) to make yourself the administrator:
--   update public.profiles set role = 'admin' where email = 'drkarendhamilton@gmail.com';
